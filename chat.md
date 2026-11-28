# Bank Evolution — chat log

## 2026-11-28 — fit pass
- Asked (Tim, all games): "make sure the user can actually see the full screen and everything" — spacing/sizing only.
- Found: in the Trial Game with 8 opponents the Roll/Bank buttons sat at 1492 px on a 659 px iPhone screen (893/800 on a 1280x800 laptop); one big tile per player.
- Built: compact scoreboard tiles (phones, sideways, 5+ players), tighter your-turn box on small screens, sideways puts the buttons beside the turn info, game scrolls into view on start.
- Verified: `node tests/fit-ui.mjs http://127.0.0.1:8905/` (WebKit, 5 sizes x normal/crowded) failed 7 of 10 before, all 10 pass after; Bank bottom now 593/659 on iPhone, 537/568 on SE, 341/393 sideways, 516/800 laptop.
- Open: nothing.
