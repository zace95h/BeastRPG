# BeastRPG V1.12 (2027-01-02)

Correctness + safety pass over V1.11. No save-format break: old saves load as before.

## Balance / spawns
- Astra town trainers now match seal-scaled wild/Warden levels (Prismere/Cindervault Lv10-12, Verdigris/Galewatch Lv17-19, Frostveil/Umbrafen Lv31-33) with scaled rewards. They were Lv65-75.
- Vale spawns match Help: Bramblevale Town is base-only; Sunpetal Fields has no final forms; final forms start at Whisperwood Forest / Mirror Lake.
- Help: 14 legendaries (was 10), spawn renormalize example corrected to 66.7/33.3.

## Battles / quests
- Battle wins now track daily quests (wildWin/trainerWin/battleWin/coins) and lifetime counters (wildWins/trainerWins/coinsEarned, arenaBest).
- Struggle appears when every move is out of PP (no more softlock).
- Burn/poison chip + Leftovers apply symmetrically (miss/block/heal turns included).
- Damage popups/logs show actual damage dealt (absorb/immune hits show no fake number).
- Guide-path cache key fixed (region was appended twice, cache never hit).

## Saves
- Save flushes on tab hide/close; manual save waits for an in-flight autosave instead of failing; reload only proceeds after a successful save.
- Two-tab guard: a stale tab can no longer silently overwrite newer cloud progress (SAVE_CONFLICT notice).
- Big-map position migration is per-save (worldVersion), not device-global.
- Battle snapshot is tied to the save id, not just trainer name.

## Trades
- Traded beasts keep IVs, EVs, nature, TM/HM moves, held item and XP (clamped).
- Cancelling a listing with a full party sends the beast to the Beast Box.
- Trade counter uses the shared counter ref (no longer overwritten by later bumps) and saves promptly.

## Stripe
- Pending purchases: list without marking, grant, save, then confirm. A crash can no longer lose a paid purchase.
- Verify-checkout checks server claimed state (once-only across devices).
- Starter Pack is one-time per account (server check).
- Webhook handles async payment success and refunds (unclaimed refunded purchases can never grant).
- LAUNCH-SETUP corrected (env vars, webhook endpoint/events, stripe_purchases table).

## Known limits (need server/DB changes, not in this build)
- Trade accept/claim and save writes are still client-trusted; full anti-cheat needs RLS/RPC enforcement in Supabase.
- A refund after a purchase was already granted cannot claw back the client save.
