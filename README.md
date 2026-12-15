# HeySolvely Website

The public HeySolvely website and desktop authentication handoff page. The Windows desktop app and overlay live in the sibling desktop project.

## Local development

```text
npm install
npm run dev
```

Set the Supabase URL and publishable key in `.env.local`. Environment files and generated `dist/` output are ignored.

## Stripe subscriptions

Copy the billing settings from `.env.example` to `.env.local` for sandbox development. Set the Stripe sandbox API key and webhook signing secret, the Supabase server secret for the same Auth project, and `APP_BASE_URL` for the website. The example Price IDs belong to the HeySolvely sandbox. Keep the Stripe and Supabase server secrets out of `VITE_` variables.

Send Stripe events to `/api/stripe-webhook` using the account and API version for the corresponding environment. For local development, forward the events with Stripe CLI and use its signing secret. Subscribe the endpoint to:

- `checkout.session.completed`, `checkout.session.async_payment_succeeded`, and `checkout.session.async_payment_failed`
- `customer.subscription.created`, `customer.subscription.updated`, and `customer.subscription.deleted`
- `invoice.paid` and `invoice.payment_failed`
- `charge.refunded`, `charge.dispute.created`, and `radar.early_fraud_warning.created`

The desktop overlay checks `/api/pass-status`. It confirms paid access against Stripe. A full refund, dispute, or early fraud warning puts the affected subscription on review hold. Clear its `solvely_billing_review` Stripe metadata flag only once the issue is resolved.

Production should use `STRIPE_BILLING_MODE=live`, the matching live Price IDs and secrets, an HTTPS `APP_BASE_URL`, and the registered live webhook. For temporary sandbox testing on the production domain, set `STRIPE_ALLOW_TEST_MODE_IN_PRODUCTION=true` deliberately and use the registered test webhook; switch it back off before launch. Add the local or preview pricing URL to Supabase Auth redirect URLs when testing Google sign-in.

## Production build

```text
npm run build
```

## Automatic deployment

The Vercel project is linked to this GitHub repository. Pushes to the production branch, `main`, deploy to `www.heysolvely.com` automatically. The Deployments page shows the commit and status for each release. [Vercel deployments](https://vercel.com/hey-solvely/heysolvely/deployments)

- `VERCEL_ORG_ID` repository variable
- `VERCEL_PROJECT_ID` repository variable
- `VERCEL_TOKEN` repository secret

After those are set, website changes deploy without editing Vercel manually. The Windows download CTA uses the site's same-domain download proxy, which streams the stable latest-release asset without sending visitors through GitHub. Desktop overlay updates do not require website edits.
