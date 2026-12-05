# Rocket Atlas

An interactive guide to 29 rocket families, from Saturn V (1967) to rockets still in development, each with its published configurations. It is one self-contained HTML page: open it in a browser, no install needed.

**Live page: https://deanpenner.github.io/Rocket-Atlas/**

It works on phones, in dark mode, and in metric or US units. Figures are current to 2 December 2026.

## What is in it

Five views, plus guided lessons:

- **Lineup.** Every rocket drawn to the same scale, with each stage coloured by the propellant it burns. Tap a rocket to see what makes it different.
- **Compare.** Put two to four rockets, or versions of one rocket, side by side: thrust, payload, thrust-to-weight, and the share of liftoff mass that reaches orbit. Every empty cell says why it is empty.
- **Orbits.** A clickable orbit diagram, which rockets carry the most to each orbit, and a "payload cliff" chart showing how payload drops the further out you go. A comparison mode shows only the rockets from Compare, in the versions chosen there.
- **Configure.** Each version of a rocket, with a chart of payload across all its versions: for example Atlas V with 0 to 5 solid boosters, Long March 5B vs 5 vs 5 with the YZ-2 third stage, or Falcon 9 expendable vs ship landing vs return to the pad.
- **Physics lab.** Start from a real rocket, then add or remove stages and boosters, change propellants, or land the booster, and see what it can carry.
- **Lessons.** The Lessons button walks through nine guided lessons across the views.

## The physics lab

The lab runs a 2D flight simulation: RK4 ascent with drag, gravity, Earth's rotation and a max-Q limit, with any number of stages and parallel boosters. It searches for the best pitch programme, then finds the payload by bisection. Higher orbits come from leftover delta-v: +2.44 km/s to transfer orbit (GTO), +3.13 km/s to the Moon and +3.6 km/s to Mars. The approach follows the Launch page of Orbital Breeze.

Nothing is tuned per rocket. Against 16 published payload figures it is off by 6.3% on average and 18% at worst (Electron). The page shows the same comparison. Read the results as comparisons between designs rather than exact predictions. Preset stage masses are published figures, except Electron's, which are estimates.

| Rocket | Destination | Published | This model | Difference |
|---|---|---|---|---|
| Falcon 9, expendable | low orbit | 22.8 t | 24.1 t | +6% |
| Falcon 9, expendable | transfer orbit | 8.30 t | 8.75 t | +5% |
| Falcon 9, expendable | Mars | 4.02 t | 4.52 t | +12% |
| Falcon 9, lands on a ship | low orbit | 18.5 t | 17.9 t | -3% |
| Falcon 9, lands on a ship | transfer orbit | 5.50 t | 5.73 t | +4% |
| Falcon 9, flies back to the pad | low orbit | 13.0 t | 13.5 t | +4% |
| Falcon 9, flies back to the pad | transfer orbit | 3.50 t | 3.60 t | +3% |
| Falcon Heavy | low orbit | 63.8 t | 62.3 t | -2% |
| Falcon Heavy | transfer orbit | 26.7 t | 25.6 t | -4% |
| Falcon Heavy | Mars | 16.8 t | 15.9 t | -5% |
| Atlas V 401 | low orbit | 9.80 t | 9.30 t | -5% |
| Atlas V 401 | transfer orbit | 4.75 t | 5.01 t | +6% |
| Atlas V 431 | low orbit | 15.7 t | 16.3 t | +3% |
| Atlas V 431 | transfer orbit | 7.70 t | 8.10 t | +5% |
| Saturn V | Moon | 43.5 t | 49.5 t | +14% |
| Electron | low orbit | 0.30 t | 0.36 t | +18% |

## Where the data comes from

Mostly the Wikipedia pages for each launch vehicle, plus news and agency reports for 2026 events (Artemis II, the first Ariane 64, the Vulcan failure, Starship Flight 15, the H3 return to flight, Zhuque-3's booster landing, the PSLV-C62 failure). The full list of links is at the bottom of the page itself and in `scripts/build.py`. Figures are as of 2 December 2026.

## Repository layout

```
index.html        the built page (this is what GitHub Pages serves)
src/              page.html template, style.css, data.js, physics.js, app.js
scripts/          build.py (assembles the page), trust.js (model vs published), trust.json
tests/            browser checks (Playwright) and physics checks (Node)
deck/             12-slide PowerPoint walkthrough, its build script and screenshots
```

## Build and test

The page needs no build to use; `index.html` is the finished file. To rebuild it after editing `src/`:

```
node scripts/trust.js     # re-runs the model against published payloads, writes scripts/trust.json
python3 scripts/build.py  # writes index.html at the repo root
```

Tests:

```
node tests/test_physics.js          # model vs published payloads, printed
node tests/sweep.js                 # mean error across the check set
pip install playwright && playwright install chromium
python3 tests/interact.py           # clicks through every view and lesson; should end with "ERRORS: []"
python3 tests/overflow.py           # phone-width overflow check
python3 tests/units.py              # metric / US units check
python3 tests/twins.py              # two versions of one rocket in Compare
python3 tests/newviews.py           # Configure charts, orbit comparison mode, missing-figure reasons
python3 tests/shoot.py              # screenshots into ./shots
```

The Playwright scripts use Playwright's Chromium by default. To use an installed Chrome instead, set `CHROME_PATH` (for example `/usr/bin/google-chrome`).

The page loads the Geist and Geist Mono fonts from Google Fonts; offline it falls back to system fonts.

## The walkthrough deck

`deck/Rocket_Atlas_walkthrough.pptx` is a 12-slide PowerPoint walkthrough of the nine lessons. Its screenshots show the earlier look, before the style-guide restyle. `deck/build.js` (pptxgenjs) builds it from the screenshots in `deck/images/`, and `deck/capture.py` retakes those screenshots from the page. The "Open the tool" links in the deck do not point at this repository's page.

## Credits

The look follows Dean Penner's style guide: Geist type, cobalt and orange, hairline rules only inside lists and tables. The physics follows Dean's [Orbital Breeze](https://github.com/deanpenner/orbital-breeze) project. Rocket Atlas was built with Claude.

No licence has been chosen yet.
