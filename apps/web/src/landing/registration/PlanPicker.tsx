import { quotePlan } from '@nexus/shared';
import { useRegistrationIntent, type BillingCycle, type PlanKey } from '../hooks/useRegistrationIntent';
import { PAYABLE_PLANS } from './payNow';

const PLAN_BLURB: Record<string, string> = {
  counter: 'One counter, billing and menu',
  floor: 'Tables, kitchen display and QR ordering',
  pass: 'Everything, with the Launch Pack included',
};

const rupees = (paise: number): string => {
  const r = paise / 100;
  return `₹${r.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(r) ? 0 : 2, maximumFractionDigits: 2 })}`;
};

/**
 * Pick the plan and billing cycle right in the form, so a visitor never has to go back to the pricing section.
 * The price shown is the server's own quote (same shared catalog), GST included.
 */
export function PlanPicker() {
  const { plan, cycle, choosePlan, setCycle } = useRegistrationIntent();
  const quote = (key: string, c: BillingCycle) => {
    try {
      return quotePlan({ planKey: key, cycle: c, offerDate: new Date() });
    } catch {
      return null;
    }
  };
  return (
    <fieldset className="lp-plan-picker" data-testid="plan-picker">
      <legend className="lp-plan-picker__legend">Choose your plan *</legend>
      <div role="radiogroup" aria-label="Payment cycle" className="lp-plan-picker__cycle">
        {(['yearly', 'monthly'] as const).map((c) => (
          <label key={c} htmlFor={`plan-cycle-${c}`} className="lp-plan-picker__cycle-opt">
            <input id={`plan-cycle-${c}`} type="radio" name="billing-cycle" checked={cycle === c} onChange={() => setCycle(c)} /> {c === 'yearly' ? 'Yearly' : 'Monthly'}
          </label>
        ))}
      </div>
      <div className="lp-plan-picker__list">
        {PAYABLE_PLANS.map((key) => {
          const q = quote(key, cycle);
          if (!q) return null;
          return (
            <label key={key} htmlFor={`plan-${key}`} className={`lp-plan-picker__opt${plan === key ? ' is-on' : ''}`}>
              <input id={`plan-${key}`} type="radio" name="plan" value={key} checked={plan === key} onChange={() => choosePlan(key as PlanKey, cycle)} />
              <span className="lp-plan-picker__name">{q.planName}</span>
              <span className="lp-plan-picker__blurb">{PLAN_BLURB[key]}</span>
              <span className="lp-plan-picker__price">
                {rupees(q.totalPaise)} <small>incl. {q.gstPercent}% GST{q.foundingApplied ? ' · Founding offer' : ''}</small>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
