# BeastRPG launch: Stripe setup (one-time, ~10 minutes)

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
- (optional) `SUPABASE_URL`, `SUPABASE_ANON_KEY` — defaults are already in code.

## 3. Files in this batch
Put the `api/` folder at the **repo root** (next to package.json), not in src:
- `api/_shared.js` — offer prices (server-side, tamper-proof) + auth check
- `api/create-checkout.js` — creates the Stripe Checkout session
- `api/verify-checkout.js` — confirms payment when the player returns
- `api/pending-purchases.js` — grants purchases if the tab was closed early

The game files (App.tsx, game-*.ts/tsx, apex sheets) go where they always go.

## 4. Test before announcing
1. Deploy, log in, buy the 80-gem pouch with a real card (£0.99).
2. You should land back in game with gems added and a purchase-history entry.
3. Refund yourself in Stripe Dashboard > Payments if you like.
4. Check Apple Pay / Google Pay appear on Stripe's checkout page on mobile
   (they show automatically when the device supports them).

## Notes
- Prices are set server-side in `api/_shared.js`. If you change a price in
  the game catalog, change it there too or players get charged the old price.
- Purchases require login (guests cannot buy) and grant once per session,
  even across devices, via purchase history + pending-purchases check.
- Under-18 wording is in the store footer. Consider adding Terms/Privacy
  pages before public launch; Stripe may ask for them during activation.
