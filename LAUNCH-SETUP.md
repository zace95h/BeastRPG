# BeastRPG launch: Stripe setup (one-time, ~10 minutes)

STATUS: Stripe is currently SANDBOX (testing only, not public). Do NOT switch to live until public launch prep. At launch: live secret key, live webhook secret, live Price IDs if used, clear sandbox pending purchases, decide whether to reset test wallets/claims/entitlements, remove the GEM STORE TEST / TEST CHECKOUT labels and test-checkout banner, redeploy, then one real £0.99 test + refund test.

The game code is launch-ready. Stripe needs your account keys, which only

you can create. Do these steps, then deploy the batch as normal.

## 1. Stripe account

1. Go to stripe.com, create/activate your account (business details + bank

   account for payouts). Live payments will not work until activation is done.

2. Developers > API keys: copy the **live** secret key (starts `sk_live_`).

   Never put this in game code or GitHub — only in Vercel (next step).

## 2. Vercel environment variables

Vercel project > Settings > Environment Variables. Add for Production:

- `STRIPE_SECRET_KEY` = your `sk_live_...` key

- `STRIPE_WEBHOOK_SECRET` = signing secret from Stripe > Developers > Webhooks (endpoint `https://YOUR-DOMAIN/api/stripe-webhook`, events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`)

- `SUPABASE_SERVICE_ROLE_KEY` = Supabase > Settings > API > service_role key (server only, never in game code)

## 3. Files in this batch

Put the `api/` folder at the **repo root** (next to package.json), not in src:

- `api/create-checkout.js` — creates the Stripe Checkout session

- `api/verify-checkout.js` — confirms payment when the player returns

- `api/pending-purchases.js` — grants purchases if the tab was closed early (grant, save, then confirm)

- `api/stripe-webhook.js` — records paid sessions in Supabase `stripe_purchases` (create that table: session_id text primary key, user_id uuid, offer_id text, claimed boolean default false)

The game files (App.tsx, game-*.ts/tsx, apex sheets) go where they always go.

## 4. Test before announcing

1. Deploy, log in, buy the 80-gem pouch with a real card (£0.99).

2. You should land back in game with gems added and a purchase-history entry.

3. Refund yourself in Stripe Dashboard > Payments if you like.

4. Check Apple Pay / Google Pay appear on Stripe's checkout page on mobile

   (they show automatically when the device supports them).

## Notes

- Prices are set server-side in `api/create-checkout.js` (OFFERS). If you change a price in

  the game catalog, change it there too or players get charged the old price.

- Purchases require login (guests cannot buy) and grant once per session,

  even across devices, via purchase history + pending-purchases check.

- Under-18 wording is in the store footer. Consider adding Terms/Privacy

  pages before public launch; Stripe may ask for them during activation.


- Checkout is intentionally card-only in `api/create-checkout.js` (`allowed_payment_method_types[0]=card`), so Klarna/Link-style options are not offered for Beast Gems. Link/Onelink is hidden per Checkout Session with `wallet_options[link][display]=never`. Apple Pay / Google Pay can still appear through card checkout where supported.
