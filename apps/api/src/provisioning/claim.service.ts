import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { AuditService } from '../core/audit/audit.service';
import { ConflictError, NotFoundError } from '../common/errors';
import type { ActorContext } from '../common/tenant-scope';
import { PasswordService } from '../iam/password.service';
import { logger } from '../logging/logger';
import { PrismaService } from '../prisma/prisma.service';
import { AutoProvisionService, isAutoEligiblePayment } from './auto-provision.service';
import { MailService } from './mail.service';
import { publicBaseUrl } from './runtime-config';
import { TRANSIENT_FAILURE_MESSAGE, type ProvisionInput } from './provisioning.dto';

export const CLAIM_TTL_MS = 72 * 3_600_000;
/** issuedBy prefix of a link that platform staff minted as a password reset (valid even after the user signed in). */
export const RESET_ISSUER_PREFIX = 'reset:staff:';
/** Wrong guesses allowed per (reference code, caller IP) per window before that caller gets 404 for a while. */
const MAX_FAILURES = 5;
const FAILURE_WINDOW_MS = 3_600_000;

/** One answer for every way the proof can be wrong, so the endpoint cannot be used to learn which part was right. */
export const CLAIM_NOT_FOUND = 'We could not find a request with those details.';
export const CLAIM_LINK_INVALID = 'This link is not valid any more. Ask us for a new one.';

export const claimIssueSchema = z
  .object({
    referenceCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9][A-Z0-9-]{3,31}$/),
    /** Last four digits of the mobile number on the request: the payer secret alone never releases a link. */
    phoneLast4: z.string().trim().regex(/^[0-9]{4}$/),
    payerSecret: z.string().min(16).max(200),
  })
  .strict();
export type ClaimIssueDto = z.infer<typeof claimIssueSchema>;

export const claimRedeemSchema = z
  .object({
    token: z.string().min(20).max(200),
    password: z.string().min(8).max(200),
  })
  .strict();
export type ClaimRedeemDto = z.infer<typeof claimRedeemSchema>;

/** `paid` on a pending answer tells the (already proven) payer whether the money has arrived yet. */
export type ClaimIssueAnswer = { status: 'ready'; token: string; expiresAt: Date } | { status: 'pending'; paid: boolean } | { status: 'manual' };

const NIL_ID = '00000000-0000-0000-0000-000000000000';

const sha256hex =(v: string): string => createHash('sha256').update(v).digest('hex');
const digest = (v: string): Buffer => createHash('sha256').update(v).digest();

/** Timing-safe equality of a digest with a stored sha256 hex string (false for null or a malformed value). */
function sameHash(given: Buffer, storedHex: string | null): boolean {
  const stored = storedHex ? Buffer.from(storedHex, 'hex') : Buffer.alloc(0);
  const ok = stored.length === 32;
  return timingSafeEqual(given, ok ? stored : Buffer.alloc(32)) && ok;
}

const escapeHtml = (v: string): string => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** One-time "set your password" links for owners of automatically created accounts. Only a hash of a token is stored. */
@Injectable()
export class ClaimService {
  /**
   * Best-effort per-instance counter (it resets on a cold start and is not shared between serverless instances). A
   * shared counter would need a new table or Redis; the real control is the 256-bit payer secret, which cannot be
   * guessed at any rate, plus the last-four-digits check. See docs/runbooks/auto-provisioning.md.
   */
  private readonly failures = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly passwords: PasswordService,
    private readonly auto: AutoProvisionService,
    private readonly mail: MailService,
  ) {
    // Once an account is finished (webhook, "check payment" or cron), the owner gets their sign-in link by email.
    this.auto.onAccountReady = async (registrationId) => {
      await this.emailWelcome(registrationId);
    };
  }

  /**
   * Emails the owner a one-time "set your password" link (never a password). Skipped when mail is not configured, when
   * the owner has already signed in, or when there is no finished account. Best effort: the page still offers the link.
   */
  async emailWelcome(registrationId: string, now = new Date()): Promise<boolean> {
    if (!this.mail.configured()) return false;
    const base = publicBaseUrl();
    if (!base) return false;
    const job = await this.prisma.registrationProvisioning.findUnique({ where: { registrationId } });
    if (!job || job.status !== 'DONE' || !job.businessId) return false;
    const input = job.input as unknown as ProvisionInput;
    const owner = await this.ownerOf(job.businessId, input);
    if (!owner || owner.lastLoginAt) return false;
    const issued = await this.issue(owner.id, registrationId, job.businessId, 'email', now);
    const link = `${base}/set-password#t=${issued.token}`;
    const name = (input.ownerName ?? '').trim() || 'there';
    const hours = Math.round(CLAIM_TTL_MS / 3_600_000);
    const sent = await this.mail.send({
      to: owner.email,
      subject: 'Your Manhar Nexus account is ready',
      text: `Hi ${name},\n\nThank you for your payment. Your restaurant account is ready.\n\nSet your password and open your dashboard:\n${link}\n\nYour sign-in email is ${owner.email}. This link works once and expires in ${hours} hours.\n\nManhar Creatives`,
      html: `<p>Hi ${escapeHtml(name)},</p><p>Thank you for your payment. Your restaurant account is ready.</p><p><a href="${link}">Set your password and open your dashboard</a></p><p>Your sign-in email is <strong>${escapeHtml(owner.email)}</strong>. This link works once and expires in ${hours} hours.</p><p>Manhar Creatives</p>`,
    });
    logger.child({ registrationId }).info({ sent }, 'welcome email');
    return sent;
  }

  /** Mints a fresh link (older unused ones stop working). The raw token is returned once and never stored or logged. */
  async issue(userId: string, registrationId: string, businessId: string, issuedBy: string, now = new Date()): Promise<{ token: string; expiresAt: Date }> {
    const token = randomBytes(32).toString('base64url');
    const tokenHash = sha256hex(token);
    const expiresAt = new Date(now.getTime() + CLAIM_TTL_MS);
    await this.prisma.$transaction(async (tx) => {
      await tx.credentialToken.updateMany({ where: { userId, usedAt: null, revokedAt: null }, data: { revokedAt: now } });
      await tx.credentialToken.create({ data: { userId, registrationId, businessId, tokenHash, expiresAt, issuedBy } });
      await this.audit.append(tx, { businessId, actor: { type: 'SYSTEM', label: 'claim-link' } }, {
        action: 'owner.claim_link_issued',
        resourceType: 'app_user',
        resourceId: userId,
        metadata: { registrationId, issuedBy, tokenRef: tokenHash.slice(0, 8) },
      });
    });
    return { token, expiresAt };
  }

  /**
   * Staff: a set-password link for ANY user of a business, including an owner who has already signed in (a forgotten
   * password). The user's sessions are revoked and the user must choose a new password, so the old password stops working
   * as soon as the link is issued. Older unused links stop working. The raw token is returned once; it is never stored.
   */
  async issueResetForStaff(actor: ActorContext, businessId: string, userId: string, now = new Date()): Promise<{ token: string; expiresAt: Date }> {
    const user = await this.prisma.user.findFirst({ where: { id: userId, businessId, realm: 'BUSINESS' } });
    if (!user) throw new NotFoundError('User not found');
    if (user.status !== 'ACTIVE') throw new ConflictError('This user is not active. Reactivate the user first.');
    const token = randomBytes(32).toString('base64url');
    const tokenHash = sha256hex(token);
    const expiresAt = new Date(now.getTime() + CLAIM_TTL_MS);
    const issuedBy = `${RESET_ISSUER_PREFIX}${actor.id ?? actor.label}`;
    await this.prisma.$transaction(async (tx) => {
      await tx.credentialToken.updateMany({ where: { userId, usedAt: null, revokedAt: null }, data: { revokedAt: now } });
      await tx.credentialToken.create({ data: { userId, businessId, registrationId: null, tokenHash, expiresAt, issuedBy } });
      await tx.user.update({ where: { id: userId }, data: { mustChangePassword: true, tokenVersion: { increment: 1 } } });
      await tx.session.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: now, revokedReason: 'password_reset_by_staff' } });
      await this.audit.append(tx, { businessId, actor }, {
        action: 'user.password_reset_link_issued',
        resourceType: 'app_user',
        resourceId: userId,
        metadata: { issuedBy, tokenRef: tokenHash.slice(0, 8) },
      });
    });
    return { token, expiresAt };
  }

  /** The payer's browser asks for the owner's link. Needs code + phone last 4 + the secret from the registration response. */
  async issueForPayer(dto: ClaimIssueDto, ip = 'unknown', now = new Date()): Promise<ClaimIssueAnswer> {
    const key = `${dto.referenceCode}|${ip}`;
    if (this.blocked(key, now)) throw new NotFoundError(CLAIM_NOT_FOUND);
    const reg = await this.prisma.registrationRequest.findUnique({ where: { referenceCode: dto.referenceCode } });
    const phoneOk = timingSafeEqual(digest(dto.phoneLast4), digest((reg?.phone ?? '').replace(/\D/g, '').slice(-4)));
    // The secret was minted when the registration form was submitted and belongs to the registration itself. The
    // payments query runs even for an unknown code (with a nil id), so a wrong code is not faster than a wrong secret.
    const payments = await this.prisma.registrationPayment.findMany({ where: { registrationId: reg?.id ?? NIL_ID } });
    const secretOk = sameHash(digest(dto.payerSecret), reg?.payerSecretHash ?? null);
    if (!reg || !phoneOk || !secretOk) {
      this.fail(key, now);
      throw new NotFoundError(CLAIM_NOT_FOUND);
    }

    // Proof is good. Nothing paid yet: ask again shortly. Money arrived but it is not an automatic case (typed amount,
    // Many Doors, amount mismatch): a person finishes it, so say so instead of leaving the payer waiting.
    // A payment that does not match its quote needs a person, whatever else is on the request.
    if (payments.some((p) => p.status === 'AMOUNT_MISMATCH')) return { status: 'manual' };
    if (!payments.some((p) => p.status === 'PAID')) return { status: 'pending', paid: false };
    if (!payments.some((p) => isAutoEligiblePayment(p))) return { status: 'manual' };
    let job = await this.prisma.registrationProvisioning.findUnique({ where: { registrationId: reg.id } });
    if (job?.status !== 'DONE') {
      await this.auto.autoProvision(reg.id, now);
      job = await this.prisma.registrationProvisioning.findUnique({ where: { registrationId: reg.id } });
    }
    // Failed for a clear reason (say, the email already has an account): waiting will not help, staff finish it.
    if (job?.status === 'FAILED' && job.lastError && job.lastError !== TRANSIENT_FAILURE_MESSAGE) return { status: 'manual' };
    if (job?.status !== 'DONE' || !job.businessId) return { status: 'pending', paid: true };

    const owner = await this.ownerOf(job.businessId, job.input as unknown as ProvisionInput);
    // The owner already signed in: this link would be a password reset for a live account. Staff handle that.
    if (!owner || owner.lastLoginAt) throw new NotFoundError(CLAIM_NOT_FOUND);
    // A link was already used to set a password (the owner has not signed in yet): a second one would let the holder
    // of the secret reset that password again. Staff re-issue from the admin if the owner really lost it.
    if ((await this.prisma.credentialToken.count({ where: { userId: owner.id, usedAt: { not: null } } })) > 0) throw new NotFoundError(CLAIM_NOT_FOUND);
    const issued = await this.issue(owner.id, reg.id, job.businessId, 'customer', now);
    return { status: 'ready', token: issued.token, expiresAt: issued.expiresAt };
  }

  /** Staff: a new link for an account that exists and whose owner has not signed in yet. */
  async issueForStaff(actor: ActorContext, registrationId: string, now = new Date()): Promise<{ token: string; expiresAt: Date }> {
    const job = await this.prisma.registrationProvisioning.findUnique({ where: { registrationId } });
    if (!job || job.status !== 'DONE' || !job.businessId) {
      throw new ConflictError('The restaurant account is not created yet for this request.');
    }
    const owner = await this.ownerOf(job.businessId, job.input as unknown as ProvisionInput);
    if (!owner) throw new NotFoundError('The owner login was not found');
    if (owner.lastLoginAt) throw new ConflictError('The owner has already signed in. Use "reset password" on their account instead.');
    return this.issue(owner.id, registrationId, job.businessId, `staff:${actor.id ?? actor.label}`, now);
  }

  /** The owner chooses a password with the link. Works once; the link then dies. */
  async redeem(dto: ClaimRedeemDto, now = new Date()): Promise<{ email: string; businessName: string }> {
    const tokenHash = sha256hex(dto.token);
    const rec = await this.prisma.credentialToken.findUnique({ where: { tokenHash } });
    if (!rec || rec.usedAt || rec.revokedAt || rec.expiresAt.getTime() <= now.getTime()) throw new NotFoundError(CLAIM_LINK_INVALID);
    const user = await this.prisma.user.findUnique({ where: { id: rec.userId } });
    // Once the owner has signed in, an old link would be a password reset for a live account: staff handle that.
    // A link that staff issued as a password reset is honoured after sign-in; a payer/claim link is not.
    const staffReset = rec.issuedBy.startsWith(RESET_ISSUER_PREFIX);
    if (!user || user.status !== 'ACTIVE' || !user.businessId || (user.lastLoginAt && !staffReset)) throw new NotFoundError(CLAIM_LINK_INVALID);
    const businessId = user.businessId;
    const passwordHash = await this.passwords.hash(dto.password);

    await this.prisma.$transaction(async (tx) => {
      // Compare-and-set: of two requests with the same link, exactly one wins.
      const won = await tx.credentialToken.updateMany({
        where: { id: rec.id, usedAt: null, revokedAt: null, expiresAt: { gt: now } },
        data: { usedAt: now },
      });
      if (won.count === 0) throw new NotFoundError(CLAIM_LINK_INVALID);
      await tx.user.update({
        where: { id: user.id },
        data: { passwordHash, mustChangePassword: false, failedAttempts: 0, lockedUntil: null, tokenVersion: { increment: 1 } },
      });
      await tx.session.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: now, revokedReason: 'password_set_via_claim' } });
      await this.audit.append(tx, { businessId, actor: { type: 'SYSTEM', label: 'claim-link' } }, {
        action: 'owner.password_set_via_claim',
        resourceType: 'app_user',
        resourceId: user.id,
        metadata: { tokenRef: tokenHash.slice(0, 8) },
      });
    });
    const biz = await this.prisma.business.findUnique({ where: { id: businessId }, select: { name: true } });
    logger.child({ businessId }).info('owner set a password with a claim link');
    return { email: user.email, businessName: biz?.name ?? '' };
  }

  // ── helpers ─────────────────────────────────────────────────────────────────

  private ownerOf(businessId: string, input: ProvisionInput) {
    const email = (input.ownerEmail ?? '').trim().toLowerCase();
    return this.prisma.user.findFirst({ where: { businessId, email } });
  }

  private blocked(key: string, now: Date): boolean {
    const f = this.failures.get(key);
    if (!f) return false;
    if (f.resetAt <= now.getTime()) {
      this.failures.delete(key);
      return false;
    }
    return f.count >= MAX_FAILURES;
  }

  private fail(key: string, now: Date): void {
    const f = this.failures.get(key);
    if (!f || f.resetAt <= now.getTime()) this.failures.set(key, { count: 1, resetAt: now.getTime() + FAILURE_WINDOW_MS });
    else f.count += 1;
    if (this.failures.size > 5000) this.failures.clear();
  }
}
