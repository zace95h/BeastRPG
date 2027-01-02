# BeastRPG V1.14.3

- Fixed Stripe Checkout creation after Stripe retired `payment_method_types` for Checkout Sessions.
- Card-only checkout now uses `allowed_payment_method_types[0]=card`, as required by the current Stripe API.
- Checkout loading modal label changed from SECURE STRIPE CHECKOUT to TEST STRIPE CHECKOUT while sandbox testing continues.
