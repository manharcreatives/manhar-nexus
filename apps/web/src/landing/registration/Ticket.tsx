import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Button, Icon, SectionLink } from '../components';
import { buildWhatsAppUrl, registrationSuccess, type BeginMode } from '../content';
import { copyText } from '../sectionsC/clipboard';
import { Copy, MessageCircle } from '../sectionsC/icons';
import { nextSteps } from './nextSteps';
import { CLAIM_COPY, lastFourDigits, setPasswordHref, supportWhatsAppUrl } from './claim';
import { fetchPayAvailable, fetchPaid, PAY_COPY, PAYABLE_PLANS, priceLine, requestPayLink } from './payNow';
import type { SubmitOptions } from './submit';
import { useClaimFlow } from './useClaimFlow';

/** The steps that really happen when the visitor pays online (shown only while Pay now is on the page). */
const PAY_NEXT_STEPS: readonly [string, string, string] = [
  'Pay online with UPI, card or net banking.',
  'Your Business Workspace is created as soon as the payment is confirmed.',
  'Set your password, sign in and open your first table.',
];
/** What follows the reference code when Pay now is offered right below it. */
const PAY_LEAD_TAIL = '. Keep this reference handy.';
const PAY_FIRST = {
  title: (name: string): string => (name.trim() ? `Almost there, ${name.trim()}!` : 'Almost there!'),
  lead: 'Pay below and your dashboard opens straight away. Your reference is ',
};

export interface TicketProps {
  contactName: string;
  restaurantName: string;
  referenceCode: string;
  begin: BeginMode;
  /** The email they registered with: with the reference code it proves the request is theirs when paying. */
  email?: string;
  /** The mobile number they registered with: its last four digits are the proof the claim call needs. */
  phone?: string;
  planKey?: string;
  billingCycle?: string;
  /** Same network options as the form (tests inject fetch). */
  payOptions?: SubmitOptions;
  onReset: () => void;
}

/**
 * Confirmation, styled as a kitchen ticket with a stamp. The stamp says RECEIVED, never PAID: the API only
 * confirms that the request was stored; no money has moved.
 */
export function RegistrationTicket({ contactName, restaurantName, referenceCode, begin, email, phone, planKey, billingCycle, payOptions, onReset }: TicketProps) {
  const success = registrationSuccess(contactName, referenceCode);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');
  const steps = nextSteps(begin);
  const who = { referenceCode, email: (email ?? '').trim().toLowerCase() };
  const payable = who.email !== '' && PAYABLE_PLANS.includes(planKey ?? '');
  // Computed once at registration time (the server judges the Founding offer by the same date).
  const [price] = useState(() => priceLine(planKey, billingCycle));
  const [payAvailable, setPayAvailable] = useState(false);
  // Until the server has answered, a person paying online sees the pay-first screen, never the "we will message you" one.
  const [payChecked, setPayChecked] = useState(false);
  const [payState, setPayState] = useState<'idle' | 'busy' | 'checking' | 'paid' | 'notYet' | 'contactUs' | 'failed'>('idle');
  // After paying: the account is built on the server, then the owner claims it with a one-time set-password link.
  const { flow, start: startClaim } = useClaimFlow({ referenceCode, phoneLast4: lastFourDigits(phone ?? "") }, payOptions);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: false });
  }, []);

  // Offer "Pay now" only when the server says online payment is on (it is off until the owner switches it on).
  useEffect(() => {
    if (!payable) return;
    let live = true;
    void fetchPayAvailable(payOptions).then((on) => {
      if (!live) return;
      setPayAvailable(on);
      setPayChecked(true);
    });
    return () => {
      live = false;
    };
  }, [payable]);

  // No button needed to get going: as soon as online payment is on, the link is made and its QR is drawn, so the
  // owner can scan it with a phone right away. The server still decides the price; this only asks for the link.
  const [payUrl, setPayUrl] = useState<string | null>(null);
  const [qrSvg, setQrSvg] = useState('');
  const autoAsked = useRef(false);
  useEffect(() => {
    if (!payable || !payAvailable || autoAsked.current) return;
    autoAsked.current = true;
    let live = true;
    void requestPayLink(who, payOptions).then((result) => {
      if (!live) return;
      if (result.kind === 'link') setPayUrl(result.link.linkUrl);
      else if (result.kind === 'paid') setPayState('paid');
      else if (result.kind === 'contact-us') setPayState('contactUs');
    });
    return () => {
      live = false;
    };
  }, [payable, payAvailable]);

  useEffect(() => {
    if (!payUrl) return;
    let live = true;
    QRCode.toString(payUrl, { type: 'svg', margin: 1, errorCorrectionLevel: 'M' })
      .then((svg) => live && setQrSvg(svg))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [payUrl]);

  // Watch for the payment quietly, so the sign-in appears by itself once the money lands.
  useEffect(() => {
    if (!payUrl || payState === 'paid') return;
    const timer = window.setInterval(() => {
      void fetchPaid(who, payOptions).then((paid) => {
        if (paid) setPayState('paid');
      });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [payUrl, payState]);

  useEffect(() => {
    if (payState === 'paid') startClaim();
  }, [payState, startClaim]);

  useEffect(() => {
    if (copied === 'idle') return;
    const t = window.setTimeout(() => setCopied('idle'), 2800);
    return () => window.clearTimeout(t);
  }, [copied]);

  const onCopy = async (): Promise<void> => {
    setCopied((await copyText(referenceCode)) ? 'done' : 'failed');
  };

  const onPay = async (): Promise<void> => {
    if (payState === 'busy') return;
    if (payUrl) {
      window.location.assign(payUrl);
      return;
    }
    setPayState('busy');
    const result = await requestPayLink(who, payOptions);
    if (result.kind === 'link') {
      window.location.assign(result.link.linkUrl);
      return;
    }
    setPayState(result.kind === 'paid' ? 'paid' : result.kind === 'contact-us' ? 'contactUs' : 'failed');
  };

  const onCheck = async (): Promise<void> => {
    setPayState('checking');
    const paid = await fetchPaid(who, payOptions);
    setPayState(paid ? 'paid' : 'notYet');
  };

  // After paying, say only "Payment received" when this page will go on to offer the sign-in; promise WhatsApp only
  // when it cannot (no payer secret in this browser).
  const paidMessage = flow.state === 'noSecret' || flow.state === 'unknown' || flow.state === 'manual' ? PAY_COPY.paidWhatsApp : PAY_COPY.paid;
  const payMessage =
    payState === 'paid' ? paidMessage : payState === 'notYet' ? PAY_COPY.notYet : payState === 'contactUs' ? PAY_COPY.contactUs : payState === 'failed' ? PAY_COPY.failed : '';

  const showPay = payable && payAvailable;
  // Self-serve: a priced plan chosen to pay and start. No review, no waiting for a person.
  const payFirst = payable && begin === 'pay-and-start' && (!payChecked || payAvailable);
  // With Pay now on the page, the next steps are the ones that really happen: pay, the account is built, sign in.
  const shownSteps = payFirst ? PAY_NEXT_STEPS : steps;

  const payBlock = showPay ? (
    <div className="lp-ticket__pay" data-testid="pay-now">
      {payState !== 'paid' && price ? (
        <p className="lp-ticket__price" data-testid="pay-price">
          {price}
        </p>
      ) : null}
      {payState !== 'paid' && qrSvg ? (
        <div className="lp-ticket__qr" data-testid="pay-qr">
          <div role="img" aria-label="QR code for your payment link" dangerouslySetInnerHTML={{ __html: qrSvg }} style={{ width: 176, margin: '0 auto', background: '#fff', padding: 4 }} />
          <p>Scan with any UPI app, or pay on this device below. This page updates by itself when the payment arrives.</p>
        </div>
      ) : null}
      {payState !== 'paid' ? (
        <Button variant="primary" size="lg" block onClick={() => void onPay()} disabled={payState === 'busy'}>
          {payState === 'busy' ? PAY_COPY.busy : PAY_COPY.button}
        </Button>
      ) : null}
      {payState !== 'paid' ? (
        <Button variant="ghost" size="sm" onClick={() => void onCheck()} disabled={payState === 'checking'}>
          {payState === 'checking' ? PAY_COPY.checking : PAY_COPY.check}
        </Button>
      ) : null}
      <div className="lp-ticket__hint" role="status" aria-live="polite">
        <p>{payMessage || PAY_COPY.later}</p>
        {payState === 'paid' && flow.state !== 'idle' ? (
          <div className="lp-ticket__claim" data-testid="claim">
            {flow.state === 'pending' ? (
              <>
                <p>{CLAIM_COPY.pending}</p>
                <p>{CLAIM_COPY.otherDevice}</p>
              </>
            ) : null}
            {flow.state === 'noSecret' || flow.state === 'unknown' ? <p>{CLAIM_COPY.later}</p> : null}
            {flow.state === 'manual' ? <p>{CLAIM_COPY.manual}</p> : null}
            {flow.state === 'timedOut' ? <p>{CLAIM_COPY.timedOut}</p> : null}
            {flow.state === 'rateLimited' ? <p>{CLAIM_COPY.rateLimited}</p> : null}
            {flow.state === 'ready' ? (
              <>
                <p>{CLAIM_COPY.ready}</p>
                <Button variant="primary" onClick={() => window.location.assign(setPasswordHref(flow.token))}>
                  {CLAIM_COPY.button}
                </Button>
              </>
            ) : null}
            {flow.state === 'timedOut' || flow.state === 'rateLimited' ? (
              <Button variant="secondary" size="sm" onClick={startClaim}>
                {CLAIM_COPY.retry}
              </Button>
            ) : null}
            {['noSecret', 'unknown', 'manual', 'timedOut', 'rateLimited'].includes(flow.state) ? (
              <Button href={supportWhatsAppUrl(`Hello, I paid for ${referenceCode} and need my set-password link.`)} external variant="secondary" size="sm">
                <Icon icon={MessageCircle} size={16} /> {CLAIM_COPY.whatsapp}
                <span className="lp-visually-hidden"> (opens in a new tab)</span>
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  ) : null;

  return (
    <div className="lp-ticket">
      <div className="lp-ticket__main">
        <span className="lp-stamp" aria-hidden="true">
          {payFirst ? 'ALMOST THERE' : 'RECEIVED'}
        </span>
        <h3 ref={headingRef} tabIndex={-1} className="lp-ticket__title">
          {payFirst ? PAY_FIRST.title(contactName) : success.title}
        </h3>
        <p className="lp-ticket__lead">
          {payFirst ? PAY_FIRST.lead : success.lead}
          <strong>{success.reference}</strong>
          {payFirst ? PAY_LEAD_TAIL : success.tail}
        </p>
        {/* The one thing to do next sits right under the heading, so it is on the first screen of a phone. */}
        {payFirst && !showPay ? <p className="lp-ticket__hint" role="status">Getting your payment ready…</p> : null}
        {payBlock}
        <h4 className="lp-ticket__next">What happens next</h4>
        <ol className="lp-ticket__steps">
          {shownSteps.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </div>
      <div className="lp-ticket__stub">
        <p className="lp-ticket__label">{success.referenceLabel}</p>
        <p className="lp-ticket__ref" data-testid="reference-code">
          {referenceCode}
        </p>
        <Button variant="secondary" size="sm" onClick={() => void onCopy()}>
          <Icon icon={Copy} size={16} /> Copy reference
        </Button>
        <span className="lp-ticket__copied" aria-live="polite">
          {copied === 'done' ? 'Reference copied.' : copied === 'failed' ? 'Could not copy. Select the code and press Ctrl+C.' : ''}
        </span>
      </div>
      <div className="lp-ticket__actions">
        <Button href={buildWhatsAppUrl({ restaurantName, contactName }, referenceCode)} external variant={showPay ? 'secondary' : 'primary'}>
          <Icon icon={MessageCircle} size={18} /> Message us on WhatsApp
          <span className="lp-visually-hidden"> (opens in a new tab)</span>
        </Button>
        {success.secondary.map((l) => (
          <SectionLink key={l.href} to={l.href.replace(/^\/#/, '')} className="lp-link">
            {l.text}
          </SectionLink>
        ))}
        <Button variant="ghost" size="sm" onClick={onReset}>
          Register another restaurant
        </Button>
      </div>
      {payFirst ? null : <p className="lp-ticket__hint">{success.secondaryHint}</p>}
    </div>
  );
}
