import { Injectable } from '@nestjs/common';
import { logger } from '../logging/logger';

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/**
 * Sends one transactional email through Resend's HTTP API (no SDK, no SMTP). Off until BOTH are set:
 *   RESEND_API_KEY   the Resend API key
 *   MAIL_FROM        a sender on a domain verified at Resend, e.g. "Manhar Nexus <hello@yourdomain.com>"
 * Never throws: a mail problem must not undo a payment or an account. Returns whether the mail was accepted.
 */
@Injectable()
export class MailService {
  configured(env: NodeJS.ProcessEnv = process.env): boolean {
    return Boolean(env.RESEND_API_KEY?.trim() && env.MAIL_FROM?.trim());
  }

  async send(message: MailMessage, env: NodeJS.ProcessEnv = process.env, fetchImpl: typeof fetch = fetch): Promise<boolean> {
    if (!this.configured(env)) return false;
    try {
      const res = await fetchImpl('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY!.trim()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: env.MAIL_FROM!.trim(), to: [message.to], subject: message.subject, text: message.text, html: message.html }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) {
        logger.child({}).warn({ status: res.status }, 'welcome email was not accepted');
        return false;
      }
      return true;
    } catch (err) {
      logger.child({}).warn({ err: (err as Error).name }, 'welcome email could not be sent');
      return false;
    }
  }
}
