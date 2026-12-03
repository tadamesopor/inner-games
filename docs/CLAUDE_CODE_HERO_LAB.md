# Claude Code task: hero lab (three heroes you can switch between)

Read this whole file first. Don't push, I push myself.

Do not add `Co-Authored-By` or any Claude/AI attribution lines to commits.

## Branch

- Start from `round-7` (it has the fixed table hero). Make sure `round-7` is clean (`git status`).
- Create a new branch `hero-lab` from `round-7`. Do all the work there.
- Never commit to `main` or `round-7`, never merge.

## Why

We don't know yet which hero tells new visitors best what InnerGames does. Three directions were made as mock-ups. Damian and Ariën want to switch between them on the real site and pick one, and later compare them in the user test.

The mock-ups:
- `docs/screens/round-7/hero_options.png` (all four side by side)
- `docs/screens/round-7/hero_option_B.png` and `hero_option_C.png`
- `docs/hero-lab/hero_mockups_reference.html`: the HTML and CSS of the mock-ups. **Copy sizes, colours, gradients and spacing from this file. Don't invent your own.** (Its fonts point to a test folder; the real site uses its own font stack, that's fine.)

## The three heroes

| key | name | what it is |
|---|---|---|
| `tafel` | A. Tafel | the current `HeroNew` on round-7, unchanged |
| `foto` | B. Grote foto | one big photo behind the text (mock-up `#B`) |
| `split` | C. Kies je groep | two halves, team and klas (mock-up `#C`) |

The old round-3 hero (`oud`) stays available too.

### B. Grote foto (`HeroFoto`)

- Full-bleed background: `PHOTOS.homeHero` (1600 version), `background-position: center 35%`, `cover`.
- Over it the gradient from the mock-up: `linear-gradient(90deg, rgba(42,24,16,.82) 0%, rgba(42,24,16,.55) 45%, rgba(42,24,16,.05) 75%)`.
- Text block on the left, same left edge as the menu: the kicker `inner growth for outer change` (yellow `--ig-yellow` is fine here, on the dark photo it passes contrast; check it), the same title and subtitle as round-7's hero, the two buttons (`bekijk de workshops`, `plan een gesprek met Ariën`).
- At the bottom left inside the hero: `o.a. gespeeld met` and the client logos from `ProofStrip`, made white (`filter: brightness(0) invert(1)`). Don't show `ProofStrip` under this hero, so the logos don't appear twice.
- At the bottom right a small caption: `Ariën tijdens een workshop`.
- The menu sits on the photo with white text, like on the orange hero (use the same mechanism as `tone="hero"`).
- Phone (under 640px): the photo on top (about 45svh, `object-position` center 30%), then the text on a dark ink block under it. The logos go back to the normal `ProofStrip` under the hero.

### C. Kies je groep (`HeroSplit`)

- Two halves side by side, full height of the hero:
  - left: photo `WORKSHOPS` photo of `ontdek-jouw-drijfveren`, gradient `linear-gradient(0deg, rgba(200,68,19,.92), rgba(200,68,19,.2) 70%)`. Title `voor je team`, text `Workshops die je team dichter bij elkaar brengen. Spelen, terugkijken, bewegen.`, button `workshops voor organisaties →` to `go('workshops', 'organisaties')`.
  - right: photo of `de-klimaat-collage`, gradient `linear-gradient(0deg, rgba(42,24,16,.85), rgba(42,24,16,.15) 70%)`. Title `voor je klas`, text `Spellen en lessen voor mbo en hbo, over klimaat, kansen en jezelf.`, button `workshops voor onderwijs →` to `go('workshops', 'onderwijs')`.
- A cream strip along the bottom: left `InnerGames · workshops met spellen, vanuit Eindhoven. Een spel haalt de rem eraf.`, right `trainer of coach? leer zelf werken met onze spellen →` to `go('trainer')`.
- The page `h1` must still say what InnerGames does for screen readers: add a visually hidden `<h1 className="sr-only">workshops met spellen voor teams en klassen</h1>`; the two visible titles are `h2`.
- The menu on the photos with white text.
- Phone: the two halves stacked, each about 50svh, then the strip.
- `// TODO Ariën: check the texts of the two halves`

## The switch

1. Change the type of `hero` in `Ctx` (`src/wf.tsx`) and `App.tsx` from `'nieuw' | 'oud'` to `'tafel' | 'foto' | 'split' | 'oud'`. `'nieuw'` becomes `'tafel'` everywhere (search for every use of `hero ===`).
2. In the ⚙ bar: replace the `hero: nieuw/oud` button with four small pills: `tafel`, `foto`, `split`, `oud`. The active one is filled.
3. A URL parameter: `?hero=foto` (or `tafel`, `split`, `oud`) sets the hero when the page opens, so I can send Ariën a link per version. Without the parameter: `tafel`.
4. Remember the choice for the session in `sessionStorage` (wrapped in try/catch), so it doesn't jump back when you click around.
5. In `Home()`: render `HeroNew` for `tafel`, `HeroFoto` for `foto`, `HeroSplit` for `split`, the old section for `oud`.
6. The test tool (`?test=...`): it keeps using `tafel` as "the new site", whatever the switch says. Don't change the test now.

## Check

- `npm run build` passes.
- Screenshots of each hero at 1489x713, 1920x960 and 390x699 in `docs/screens/hero-lab/` (`foto_1489.png`, `split_390.png`, and so on). Compare B and C with the mock-ups and tell me what is different.
- Tab through each hero: every button reachable, visible focus.
- No horizontal scroll on the phone.

## Commits

1. `hero lab: switch between tafel, foto, split and oud`
2. `hero lab: foto hero`
3. `hero lab: split hero`

Add this file and the reference HTML in the first commit.
