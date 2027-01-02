# BeastRPG V1.15 (pending bundle, not deployed yet)

Includes everything from pending V1.14.5:
- Stripe Link/Onelink hidden at checkout.
- Battle arena WebGL/setup failures caught with fallback instead of a full-screen unhandled rejection.
- Hidden battle-arena prewarm delayed 8 seconds after login/reload.
- Diagnostic overlay ignores nonfatal WebGL context creation failures.
- World WebGL failure releases loading into 2D fallback.

Battle layout batch from the Novawing/Astralark screenshot:
- FIGHT / PARTY / ITEMS / RUN are now one bottom-centre row instead of a pyramid.
- Enemy and player HP cards are smaller (max 190px) with name and level on the first row, so level labels no longer clip off the card edge; type/status/rarity chips wrap underneath.
- Enemy card sits over the enemy on the right; player card stays bottom-left without overlapping the command row.
- Player sprite reduced from 48dvh to 42dvh and enemy from 38dvh to 34dvh, both pulled in from the edges to reduce wing clipping.
- Arena pads are slightly larger and pulled in from the edges to sit under the new sprite centres.
- Capture-ball throw/target points adjusted to the new sprite centres.
- Battle log narrowed; short-landscape card scaling removed because the cards are already smaller, command row scale raised to 0.94 for touch size.
- 1x/2x speed toggle remains top-centre.

Deployment note: hold until this bundle is worth one deployment, unless a blocker appears.
