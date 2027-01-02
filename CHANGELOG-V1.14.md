# BeastRPG V1.14 — Phase C: server Beast Gem wallet

- On login, existing gems/cosmetics/pets/boosts/Monthly Pass import once into the server wallet; after that the save values are ignored.
- Gem balance, cosmetics, pets, boosts, party slots, Trade Refresh tier and Monthly Pass come from Supabase entitlements.
- Daily quests, bonus chest, achievements and trainer-level gems pay through claim_gem_reward (once only).
- Gem spending goes through spend_gems (server price/balance/ownership checks).
- Monthly Pass daily 50 gems goes through claim_monthly_pass.
- Stripe webhook + verify-checkout credit gems/pass via credit_stripe_purchase; refunds claw back via refund_stripe_purchase. Client only grants save-based bundle items.
- Beast Coins unchanged (still in save).
- Guests keep local-only gems (no account wallet, no purchases).
- IMPORTANT: run Phase C step 2C SQL (credit/refund RPCs) before deploying, or Stripe fulfilment will retry/fail.
- Stripe is still SANDBOX. Before public launch: switch live secret key + webhook secret + Price IDs in Vercel, clear sandbox pending purchases, decide on resetting test wallets. Assistant to remind/help at launch.
