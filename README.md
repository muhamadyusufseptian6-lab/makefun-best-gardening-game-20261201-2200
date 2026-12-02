# 🌻 Mira's Emberleaf Garden — 120 gold by the Harvest Festival

[![Make the best gardening game](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/muhamadyusufseptian6-lab/makefun-best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/muhamadyusufseptian6-lab/makefun-best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**The pitch:** Mira has **14 days** and **12 beds** to earn **120 gold** before the Harvest Festival — plant 4 original crops on 2-, 3-, 4- and 5-day schedules, keep the soil damp or growth stalls, and save Emberroot for Emberfall, where it pays **33g instead of 22g**. Water carries between days, ripe crops wither in 2 days, and every click answers at once.

## The game

Mira tends Emberleaf Hollow, a hillside garden with twelve beds, a stone well, and one very demanding festival stall. Each day she can plant, water, and harvest; each night the soil dries 25% and every watered crop grows a step closer to ripe. The season's calendar runs across the top of the screen — Sunleaf (Days 1–7) pays Sunpetal 9g, Emberfall (Days 8–14) pays Emberroot 33g — so the real choice is always *what to plant now* versus *what the season rewards*.

- **4 original crops:** Sunpetal (2 days, 6g), Moonbean (3 days, 10g), Frostmelon (4 days, 16g), Emberroot (5 days, 22g) — each recognisable at every growth stage, from seed to ripe.
- **Water + soil that carry between days:** moisture persists overnight and decays; a crop below 30% soil moisture stalls for the day.
- **Named deadline, visible consequence:** 120 gold by Day 14, or the festival stall stays half empty.
- **Seed + harvest inventory:** a counted seed pouch and a harvest basket that sells the moment you pick.
- **The watering can in hand:** Mira holds it in the HUD, and the can tool waters any bed with one click.
- **Keyboard + mouse:** 1–4 pick seeds, W can, H basket, Space ends the day, ? opens the help overlay.

## Play it

Open `game/index.html` in desktop Chrome — static files, no network, no build step.

## Layout

- `game/index.html` — the page shell and HUD layout
- `game/styles.css` — Emberleaf Hollow's palette (leaf green, soil brown, sunleaf gold)
- `game/js/crops.js` — the crop table: prices, schedules, stages, season bonuses
- `game/js/state.js` — game state, fresh starts, and the demo gardens
- `game/js/garden.js` — the rules: plant, water, harvest, buy seed, end day
- `game/js/render.js` — HUD, season calendar, beds, inventories, diary
- `game/js/input.js` — mouse + keyboard
- `game/js/shots.js` — deterministic demo states for the screenshots
- `game/js/main.js` — boot
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes `dossier.json`

## Screenshots

1. `1-cover.jpg` — Day 5, mid-action: beds at every growth stage, can in hand, full HUD and calendar.
2. `2-planting.jpg` — Day 1: first seeds in the soil.
3. `3-harvest.jpg` — Day 9, Emberfall: ripe crops and a full basket.
4. `4-festival.jpg` — Day 13: 108 of 120 gold, one day left.

---

*Built for the [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200) bounty on [make.fun](https://make.fun). Play free bounties with referral code `515temp1`.*
