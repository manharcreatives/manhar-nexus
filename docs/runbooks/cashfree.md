# Cashfree: owner subscription payments (platform side)

What it does: when a restaurant owner registers on the website, Manhar staff open **Registrations**, check the
details and press **Send payment link**. Cashfree emails the owner a secure link (staff also get it to share on
WhatsApp). When the owner pays, Cashfree calls our webhook, the request shows **Paid**, and staff press **Create
restaurant account**. Creating the account stays a deliberate click; nothing is auto-created from a payment.

This is the *platform's* billing (owners paying Manhar). It is not the restaurants' own table billing, which uses
UPI QR (`checkout.upi_vpa`).

## Keys (never commit them)

Cashfree dashboard > Developers > API Keys. Use the **sandbox (test)** pair first.

| Variable | Value |
|---|---|
| `CASHFREE_CLIENT_ID` | App ID |
| `CASHFREE_CLIENT_SECRET` | Secret Key (also the webhook signing key) |
| `CASHFREE_ENV` | `sandbox` (default) or `production`. Selects the API host; the pair must match. |
| `CASHFREE_API_VERSION` | optional, default `2025-01-01` |
| `CASHFREE_WEBHOOK_URL` | optional; default `${QR_PUBLIC_BASE_URL}/api/public/cashfree/webhook` |

Local: put them in `apps/api/.env` (gitignored). Vercel:

```
npx vercel env add CASHFREE_CLIENT_ID production --scope manhar-creatives-projects
npx vercel env add CASHFREE_CLIENT_SECRET production --scope manhar-creatives-projects
npx vercel env add CASHFREE_ENV production --scope manhar-creatives-projects      # sandbox until go-live
```

Without the two keys the API still boots; **Send payment link** answers 503 "Online payments are not set up".

## Webhook

URL Cashfree must call: `https://<public host>/api/public/cashfree/webhook` (set in the dashboard under
Developers > Webhooks, and/or sent per link as `link_meta.notify_url`, which we do when the URL is known).

- Signature: `x-webhook-signature` = base64(HMAC-SHA256(secret, `x-webhook-timestamp` + raw body)). We verify over the
  **raw** body (`rawBody: true` in `createApp`) and accept the dotted variant that one Cashfree page shows.
  Nothing is applied before it verifies; a bad signature is a 401.
- Idempotent: retries are `duplicate`; six simultaneous retries apply exactly once (compare-and-set on status).
- A wrong or missing paid amount is **not** treated as paid: the link becomes `AMOUNT_MISMATCH` ("Check amount" in
  the UI) for a person to look at.
- `PAID` wins over an earlier `EXPIRED`/`CANCELLED`; an `EXPIRED` after `PAID` changes nothing.
- Unknown links and other event types get 200 so Cashfree stops retrying. Not configured gets 503 so it retries later.

## Database

Migration `20261105170000_registration_payment` adds one table (`registration_payment`). It is additive. Apply with
`npx prisma migrate deploy` (use `DATABASE_URL_UNPOOLED`). Take a backup first on production.

## Testing in sandbox

1. Set the sandbox keys; start the API and web.
2. Registrations > a request > **Send payment link** > amount > **Create link**.
3. Open the link, pay with Cashfree's test card / UPI (sandbox page lists them).
4. For the webhook to reach a local machine you need a public tunnel; otherwise test on the deployed preview.
   Without one, the signed-webhook path is covered by `apps/api/test/cashfree.e2e-spec.ts`.

## Verified against the real Cashfree sandbox (5 Nov 2026)

Done with a test key pair, a Rs 1 link and the sandbox net-banking simulator:

- `POST /pg/links` accepts `x-api-version: 2025-01-01` and returns `cf_link_id`, `link_url` (payments-test.cashfree.com) and `link_status: ACTIVE`.
- After the simulated payment, `GET /pg/links/{id}` returns `link_status: PAID` and `link_amount_paid` (the FAQ's warning that the status may not update did not apply), and `GET /pg/links/{id}/orders` lists the order (`order_status: PAID`, `order_id` like `CFPay_...`).
- Our **Check payment** path ran against those real responses and marked the payment PAID with the real order id.
- The link page shows "Business Name" until the business name/logo is set in the Cashfree dashboard. **Set it before real owners see it.**

## Webhook on production (5 Nov 2026, sandbox keys)

Production redeployed with the sandbox keys; a Rs 1 sandbox link whose `notify_url` was the production webhook was paid in the simulator. Vercel runtime logs show Cashfree calling `POST /api/public/cashfree/webhook` three times, all answered **200** with no "bad signature" warning, so **Cashfree's real signatures verify** with our check. The link had no row in the production database (writing test rows to production was deliberately not done), so those calls were acknowledged as ignored.

Not yet seen: which of those three events was the link event and its exact body. Since this version every webhook logs its event type and outcome ("cashfree webhook handled": `event`, `linkEvent`, `outcome`) without any payload. Pay one more sandbox link that exists in the database (created from Registrations) and check the log shows `linkEvent: true, outcome: updated`. **Check payment** remains the dependable fallback.

## Go-live checklist

- [ ] Cashfree KYC/activation done and Payment Links enabled on the live account.
- [ ] Production keys added; `CASHFREE_ENV=production`.
- [ ] Webhook URL set in the live dashboard and a real small payment tested end to end.
- [ ] GST invoice for the subscription (Cashfree does not issue Manhar's tax invoice).
- [ ] Landing/legal copy matches what actually happens (payment link by email/WhatsApp, Cashfree page).

## How a payment link is priced (quote flow)

- The price comes from the plan catalog in `packages/shared/src/billing.ts` (`quotePlan`). Staff pick plan, cycle and Launch Pack; the API computes the amount (Founding 25% off judged at the registration date, GST 18% on the discounted subtotal, integer paise). The browser's number is never trusted.
- A typed amount is still possible but needs a reason (3-200 chars), stored with the link (`quote.override.reason`).
- One live link per request. A second one returns 409 until staff tick "replace": the API cancels the old link at Cashfree first and aborts if Cashfree refuses (for example it was just paid), so nobody is charged twice.
- A test (`apps/web/src/landing/content/plans.parity.test.ts`) fails the build if the landing page prices differ from the catalog. Change prices in BOTH places in one commit.

### Cancel endpoint (verified on the sandbox, 6 Nov 2026)

`POST /pg/links/{link_id}/cancel` with body `{}` returns 200 and `link_status: CANCELLED`; a later GET shows `CANCELLED`. Cancelling again returns 400 `link_not_active` ("Only link in ACTIVE state can be cancelled"), which is also what a paid or expired link returns.

## Deploying the quote release (order matters)

1. Back up Neon (branch or dump, see `backup-restore.md`).
2. Apply migration `20261106100000_registration_payment_quote` with the UNPOOLED URL: `npx prisma migrate deploy`. It only adds nullable columns and `source` with a default, so the old code keeps working while it runs.
3. Deploy the API/web. Deploying before step 2 breaks the Registrations page and payment-link creation (the code selects the new columns).

## Rollback

- Code: redeploy the previous Vercel deployment (`rollback.md`). The new columns are additive and ignored by the old code, so the migration does NOT need to be reverted.
- Links already created keep working; their breakdown is stored in `registration_payment.quote`.
- Only if you must remove the columns (not normally needed): `ALTER TABLE "registration_payment" DROP COLUMN "planKey", DROP COLUMN "billingCycle", DROP COLUMN "quote", DROP COLUMN "source";` after the old code is live.

## Webhook signature and going live

- The webhook signature is checked with the **client secret** (`CASHFREE_CLIENT_SECRET`); there is no separate webhook-secret variable (`cashfree.controller.ts` reads `cashfree.config().clientSecret`). Switching to the live key pair changes the verifying secret at the same time.
- **Set `CASHFREE_ENV=production` in the same step as the live keys.** Any other value (or unset) means sandbox: the API would send live keys to `sandbox.cashfree.com`, which rejects them, and sandbox keys to production.
- Keep the sandbox pair in Vercel until the live keys and the dashboard webhook for production are ready; payment links answer 503 when the keys are missing.

## Environment variables (names only; values never go in the repo)

| Name | Needed | If missing |
|---|---|---|
| `DATABASE_URL` (pooled; Vercel adds `connection_limit=1`), `DATABASE_URL_UNPOOLED` (migrations) | yes | API cannot start / migrate fails |
| `JWT_ACCESS_SECRET` (64+ chars), `REGISTRATION_IP_SALT` (32+ chars) | yes | API refuses to start |
| `PLATFORM_BOOTSTRAP_EMAIL`, `PLATFORM_BOOTSTRAP_PASSWORD` | yes | no platform admin on a fresh DB |
| `CORS_ORIGIN` | yes | browser calls blocked |
| `TRUST_PROXY=1` | yes on Vercel | with 0 every visitor shares one rate-limit bucket |
| `QR_PUBLIC_BASE_URL` (production origin, no trailing slash) | yes | no payment return URL, no AutoPay link, no default webhook URL |
| `CASHFREE_CLIENT_ID`, `CASHFREE_CLIENT_SECRET` | for payments | payment links answer 503 |
| `CASHFREE_ENV` (`production` / `sandbox`) | with the keys | wrong host for the key pair |
| `CASHFREE_API_VERSION`, `CASHFREE_WEBHOOK_URL` | optional | defaults (2025-01-01; `QR_PUBLIC_BASE_URL` + `/api/public/cashfree/webhook`) |
| `CRON_SECRET` (32+ chars) | yes, for the cron | cron route answers 503 |
| `CUSTOMER_PAY_ENABLED`, `SUBSCRIPTIONS_ENABLED` | optional, off by default | feature stays off |
| `CUSTOMER_PAY_RATE_LIMIT`, `CUSTOMER_PAY_RATE_TTL_MS`, `REGISTRATION_RATE_LIMIT`, `REGISTRATION_RATE_TTL_MS`, `LOG_LEVEL` | optional | defaults |

GitHub repository secrets for the scheduled cron workflow: `APP_URL`, `CRON_SECRET`.

## UPI AutoPay (monthly plans) — Cashfree Subscriptions

Off by default. Staff open **UPI AutoPay** on a request in Registrations, press *Create AutoPay link*, and send the owner the link (copy or WhatsApp). The owner opens `/pay/autopay/<token>` on their phone, approves the mandate in their UPI app (a ₹1 test debit is refunded), and Cashfree then debits the plan's **monthly price + 18% GST** every month. The price is always the server's `quotePlan` (monthly cycle, no Launch Pack, no Founding discount); the browser never sends an amount.

**To turn it on**
1. Cashfree dashboard: make sure **Subscriptions** is enabled for the merchant account and UPI AutoPay is allowed (the sandbox has it; production may need a request to Cashfree support). Without it Cashfree answers 4xx and staff see "Cashfree said no (...)".
2. In the Cashfree dashboard webhooks, subscribe the SAME webhook URL (`/api/public/cashfree/webhook`) to the subscription events: `SUBSCRIPTION_STATUS_CHANGED`, `SUBSCRIPTION_AUTH_STATUS`, `SUBSCRIPTION_PAYMENT_SUCCESS`, `SUBSCRIPTION_PAYMENT_FAILED`. Use webhook version 2025-01-01.
3. Apply migration `20261106140000_registration_subscription` (additive: two new tables) to Neon before deploying (backup, unpooled URL).
4. Set `SUBSCRIPTIONS_ENABLED=true` (and keep `QR_PUBLIC_BASE_URL` set so Cashfree returns the owner to our page) and redeploy.
5. The approval screen is Cashfree's JS SDK, so the CSP allows `https://sdk.cashfree.com` (script, connect, frame) and the Cashfree hosts (frame, connect) **only on `/pay/autopay/*`**. Every other path keeps the strict policy (`script-src 'self'`, `connect-src 'self'`, `frame-src 'none'`), so a compromised third-party script cannot read the owner's payer secret from `localStorage` on the registration, `/pay/return` or `/set-password` pages. This is two header rules in `vercel.json` (a negative-lookahead rule for everything except that path, and a rule for it) and the `@strict` / `@autopay` matchers in `deploy/Caddyfile`; `apps/api/src/cashfree/csp-scope.spec.ts` pins which policy applies to which path. The payment-link flow is a full-page redirect and needs no CSP entry.

**Verified on the sandbox:** create a PERIODIC monthly UPI subscription (`POST /pg/subscriptions`, api version 2025-01-01, returns `subscription_session_id`, status `INITIALIZED`), read it (`GET /subscriptions/{id}`, issues a fresh session each time), cancel it (`POST /subscriptions/{id}/manage` `{action: "CANCEL"}` → `CANCELLED`).

**NOT verified (documented API only, no way to exercise it headlessly):**
- The owner approval screen: `Cashfree({mode}).subscriptionsCheckout({subscriptionsSessionId, redirectTarget: '_self'})` from `https://sdk.cashfree.com/js/v3/cashfree.js` (`apps/web/src/autopay/AutopayApp.tsx`). Open a generated link in a browser against the sandbox and complete it once before enabling in production.
- The subscription webhook bodies: parsed from the docs' examples (`apps/api/src/cashfree/subscription.events.ts`); the signature is assumed to be the same scheme as links. Watch the first real events in the logs (event type + outcome are logged, no payload).
- Whether production will accept the account for Subscriptions at all.

**Behaviour to know**
- One live mandate per request. A mandate the owner has not approved can be replaced (cancels the old one at Cashfree first); an approved one must be cancelled first.
- The first successful monthly debit counts as "paid" (a PAID payment row with source `AUTOPAY`, request becomes QUALIFIED, "Create restaurant account" unlocks). If a payment link was already paid, the first AutoPay debit is scheduled a month after it.
- A debit whose amount differs from the quote is recorded as `AMOUNT_MISMATCH` and does not count as paid.
- UPI AutoPay without extra authentication is limited to ₹15,000 per debit (all plans are far below). Pre-debit notifications are sent by the bank/UPI app and Cashfree.
- A failed monthly debit is recorded and shown to staff (last debit status); Cashfree's own retry rules apply. There is no automatic dunning email yet.

## Real-money smoke test: Rs 1 (live keys)

Use this once, after the live keys are set, to prove the whole chain with real money before the first client.

1. Vercel env (Production): live `CASHFREE_CLIENT_ID` / `CASHFREE_CLIENT_SECRET`, `CASHFREE_ENV=production`, `QR_PUBLIC_BASE_URL`,
   `CUSTOMER_PAY_ENABLED=true`, `CRON_SECRET`, and **`TEST_PAY_EMAILS=<your own email>`**. Redeploy.
2. Cashfree dashboard: webhook URL `https://<origin>/api/public/cashfree/webhook` (version 2025-01-01, payment-link events).
3. Register on the live landing page with **that same email** and a priced plan (Counter / Floor / Pass).
4. The ticket shows the normal plan price, but the Cashfree link charges **Rs 1** and its purpose starts with `[TEST Rs 1]`.
   Pay it with your own UPI.
5. Within seconds: the webhook marks it PAID, the account is created automatically, `/pay/return` (or the ticket) shows
   "Set your password", and you can sign in. Platform admin > Clients shows the plan, "Paid until" and source Link.
6. Clean up: remove `TEST_PAY_EMAILS` from Vercel, redeploy, and delete the test restaurant under Clients if you do not
   want to keep it. Refund the Rs 1 in the Cashfree dashboard if you like.

Only registrations whose email is on the allowlist are affected. Typed-amount links, AutoPay and everyone else are charged normally.
