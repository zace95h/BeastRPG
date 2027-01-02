# BeastRPG V1.14.5 (pending bundle, do not deploy alone unless WebGL load error persists)

- Includes V1.14.4 Stripe Link/Onelink hiding.
- Battle arena WebGL/setup failures are now caught and fall back instead of becoming an unhandled rejection that covers the game.
- Hidden battle-arena prewarm is delayed 8 seconds so it does not create a second WebGL context while the world renderer is building after reload/login.
- Diagnostic error overlay ignores nonfatal "Error creating WebGL context" failures.
- If the world WebGL context cannot be created, loading releases into the 2D fallback instead of waiting for the long timeout.
- Battle scene now marks itself warmed if the 3D arena fails, so battle can open with fallback visuals.
