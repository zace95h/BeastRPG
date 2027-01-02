# BeastRPG V1.13 (2027-01-02)

Anti-cheat Phase B client switch. No save-format change.

## Trades
- Listing, cancelling, accepting and claiming now call Supabase RPCs (`list_trade`, `cancel_trade`, `accept_trade`, `claim_trade`) instead of writing the trades table directly.
- The server derives the player from the login token, validates the beast JSON, enforces legal status transitions atomically, and caps active listings at 20.
- Reading listings is unchanged. Direct table writes can be revoked once V1.13 is deployed and tested.

## Version
- In-game saved label updated to 2027 V1.13.
