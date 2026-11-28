# Bank Evolution — progress

## START HERE
Read this file, then `chat.md`. Last updated: 2026-11-28.
Live: https://timothyhadfield.github.io/bank-evolution/ · Repo: TimothyHadfield/bank-evolution

## Goal right now
A one-page tool for the BANK dice game: evolve bot strategies, make saved ones compete, and play a Trial Game against them. No open work.

## Status
| Item | State |
|---|---|
| Plain-JS page `index.html` (served), React source `app.jsx` (not served) | live |
| Phone fit (no sideways scroll) | done earlier |
| Fit pass 2026-11-27 (Trial Game screen fits on one screen) | done 2026-11-28, `tests/fit-ui.mjs` all pass |

## Authorized next steps
None.

## Standing instructions
- Tim, fit pass: "make sure the user can actually see the full screen and everything" — spacing/sizing only, no restyling.

## Traps
- There is NO local clone in Code Projects. The folder `Board and Card Games/bank_Evolution.html/` in the Code Projects root repo is an OLDER copy (Nov 2025: no phone fix, no icon); never commit from there. Clone this repo to `C:/Users/timha/AppData/Local/Temp/claude/wt/` to work.
- The Trial Game needs saved species (localStorage key `bankSpecies`); tests seed it.

## Decisions
- Trial Game: scoreboard tiles go compact (name over score, "Banked" beside the score) on phones, sideways phones, and when there are 5+ players; the game scrolls to the top when it starts so the scores and Roll/Bank are all in view.

## NOT verified
- On a real iPhone (checked in WebKit at 393x659, 320x568, 659x393 only).

## Rejected / parked
(none)
