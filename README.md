# EVERY NOSE PAINTS THE FLOOR

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm26-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm26-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Every warden paints a translucent scent cone on the garden
floor. Painted floor is unsafe floor — cross it, or don't.**

A top-down stealth game in the noon perfume gardens: **40 gardens
x 4 winds = 160 levels, 10 districts, 9 nose kinds, 480 medals,
880 warden shifts, 1,160 hides, $78,000 of vials** (summed from
the campaign data by `tools/verify.mjs`, never typed twice).
Each warden's cone shades the floor they can smell: amber is
watched, red is naming you. Above every warden their own
suspicion bar rises inside the cone and **decays in view**
outside it — 87% and falling is a recovery you can plan around,
not a global meter. Your stolen vial trails scent downwind, so
a cone touching the plume starts naming you before it sees you;
the watch hunts the scent ghost where the plume says you are.
The wind **veers on a timer** with a chime warning and every
cone swings with it.

In level 65, Fountain Market in an East wind, you carry the
**$500 vial** with a $118 purse at a near-miss 87%: **sprint
the cone edge for 4s** free, **wash for $16** and lose the $60
medal, or **cedar smoke for $22** so they sneeze and search 2s
longer after. Caught at 100%, the vial is **Odile March's** —
the Master Nose names it in 2.2 seconds. Nine nose kinds paint
differently: Sniffers smell 12m, Watchers never move their cone,
Dozers wake on a sneeze, Searchers forget slowest at 6%/s.
Six priced tools each carry a loss: wash $16, cedar $22, onion
$28, rose water $35, borrowed coat $44, fountain key $55.
Peaking at 70–99% is a near miss — *she smelled you, not saw
you*, a sneeze sounds and the watch turns WARY; under 70% is
*never noticed* and earns the third medal. A headless bot
searching sprint / walk / crouch / wash / cedar / wait-for-veer
per cone crossing finishes **all 160 levels never noticed**,
worst peak 66.1%, spending $3,408 across the campaign —
measured by `tools/verify.mjs`, not claimed. Sneezes, footsteps
and the veer chime are synthesized in code.

Play: WASD or arrows move, Shift sprint (plume widens), C
crouch (plume thins), 1–6 tools, E gate, G almanac, T next
wind, R retry, click to step. Serve the folder and open
`game/index.html` in a desktop browser; no network, no build.
Verify counts, cone rules and the bot campaign with
`node tools/verify.mjs`; re-render the screenshots with
`python3 tools/render-screenshots.py`.
