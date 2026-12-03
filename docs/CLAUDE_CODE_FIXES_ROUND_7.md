# Claude Code task: fixes round 7 (from the user test, 8 responses)

Read this whole file first, then do the parts in order, one commit per part. Run `npm run build` after every part. Don't push, I push myself.

Do not add `Co-Authored-By` or any Claude/AI attribution lines to commits.

Don't change: leader mode, the tracking events that already exist, the replay, the old vs new look switch, the hero table animation. Keep every existing `TODO Ariën` comment.

## Why

8 people did the remote test (see `User_test_results_8.docx`). The basics work: everyone finished all 4 tasks, 7 of 8 found the site easy, 4.5/5 professional, 4.6/5 playful. But:

1. 3 of 8 missed what InnerGames is and why it exists ("Bij de ingang: waarom is InnerGames er", "Een helder verhaal? Wat is/doet InnerGames en met welke missie?"). The new visitor found the old site clearer.
2. 6 of 8 played The Elemental Five for about 4.5 minutes, but afterwards 5 would do "niets". Nobody saw a next step. (One tester did buy the game afterwards, by contacting Ariën. So the next step should be easy to take on the site.)
3. For "a team of 12 that works on collaboration", only 2 chose Energiek team!. 3 chose Kansen Keren. The cards don't say what a workshop is about.
4. 6 of 8 would use the form, but 2 of them want a phone call afterwards and 2 others prefer calling or mailing Ariën.
5. Clicks were logged on things that aren't links (game cards, the games page intro, the "speel de demo" heading).
6. On an iPhone, one tester could not get back to the website after pressing Klaar ("Ik kan niet terug naar de site").
7. The trainer didn't open train-de-trainer.

## Part 1. Homepage: "waarom InnerGames"

### 1a. Hero subtitle (`HERO.sub` in `src/pages.tsx`)

Keep the title. New subtitle, it has to say "workshops met spellen" in plain words:

> InnerGames maakt spellen en geeft workshops waarin je groep samen speelt, praat en ontdekt wat er speelt. Meestal 1,5 tot 4 uur, bij jullie op locatie of in Eindhoven.

Check that title, subtitle and both buttons still fit in the first screen at 1440x647, 1489x713 and 390x699.

### 1b. New section "waarom InnerGames", right after `<ProofStrip />`, before "waar kom jij voor?"

A stop on the speelpad, like the other sections. Cream background, same section style as "zo werkt het".

- Left: H2 `waarom InnerGames`, then this text (it reuses lines that are already on the team page, so it's Ariën's own tone):

  > Een spel haalt de rem eraf. Wie speelt, laat zien hoe hij of zij echt in elkaar zit. Daarom maken we spellen en workshops waarin je speelt, terugkijkt en beweegt. Zo leren teams, klassen en trainers iets over zichzelf en over elkaar.
  >
  > **inner growth for outer change.**

  Under it a ghost button `ontmoet Ariën en het team →` to the team page.
- Right: the three pillars from the team page (`PILLARS` in `src/team.tsx`: spelen, reflecteren, bewegen) as three small text cards. Export `PILLARS` from `team.tsx` and import it, don't copy the text.
- Add `// TODO Ariën: check the "waarom InnerGames" text` above the text.
- Mobile: text first, the three cards stacked under it.

## Part 2. Workshop cards: what is it about

### 2a. New field `theme` in `src/data.ts`

Add `theme: string` to the workshop type and fill it in. Short, lowercase, one line:

| slug | theme |
|---|---|
| energiek-team | samenwerken in je team |
| de-klimaat-collage | klimaat en duurzaamheid |
| hoezo-raar | jezelf laten zien in een veilige groep |
| positive-masculinity | man zijn en rolpatronen |
| kansen-keren | ongelijke kansen in de samenleving |
| ontdek-jouw-drijfveren | jezelf en je drijfveren leren kennen |
| hoofd-en-lichaam | focus, stress en balans |
| het-impact-imperium | circulaire economie |
| memorystory | verhalen delen en elkaar leren kennen |

Add `// TODO Ariën: check the themes` above the list.

### 2b. Show it

- On `WorkshopCard`: a line `over: {theme}` between the audience tags and the title, in `ig-card__meta` style, the word "over:" in normal weight and the theme in semibold.
- On the workshop detail page: the same line under the title.
- Keep all cards in a row the same height.

## Part 3. The Elemental Five: a next step after playing

On the game page of The Elemental Five (`FullGame` in `src/shop.tsx`), directly under the game frame (and also under the closed state), add a strip that is always visible:

> **Zelf spelen met je groep?**
> [koop het spel · {price}]  [boek de workshop]

- `koop het spel` adds `elemental-five-compleet` to the cart (if it isn't in there yet) and opens the cart, like the buy button higher on the page.
- `boek de workshop` goes to the workshop `ontdek-jouw-drijfveren` (the same target as the game's own "boek een workshop" link).
- Log `e5:cta` with detail `koop` or `workshop` when clicked (through `logEvent`, like the other e5 events).
- When the game sends `e5:element-done` for the first time, or `e5:finished`, or the player clicks `sluit de demo`: scroll the strip into view if it isn't visible and highlight it once (a short yellow background pulse, off for `prefers-reduced-motion`).
- In test mode the strip stays, it's part of the site.
- The game's own end screen links (koop / workshop through `bridge.js`) keep working as they are.

## Part 4. Contact form: say that Ariën calls back

In `Contact` in `src/pages.tsx`, directly above the `verstuur` button, one line in body text:

> Ariën belt of mailt je binnen 2 werkdagen.

This matches the text on Ariën's card. Keep the existing `TODO Ariën: check the response time` and add one more above the new line. Keep the call and WhatsApp buttons on the card as they are.

## Part 5. Make clickable things real links

- `GameCard` (`src/shop.tsx`) and `WorkshopCard` (`src/pages.tsx`) are `<article onClick>`. Make the whole card a real link: the card title becomes a `<button>` (or `<a href>` with the clean URL from `seo.ts`) with a stretched click area over the whole card (`after:absolute after:inset-0`), so keyboard users can reach it and the tracking sees a link. The inner buttons (`bekijk →`, `in mand`) must stay clickable on top (`relative z-10`).
- Check `src/tracking.ts`: how does it decide that a click was on "something that is not clickable"? Make sure a click anywhere on a card that is a link is no longer counted as a dead click. Don't change the event format.
- Games page (`Games` in `src/shop.tsx`): change the subtitle to:
  > Vier spellen om te spelen, te leren en te groeien. The Elemental Five kun je hier meteen spelen.

  (The Elemental Five is one game in three versions, so it's four games, not six.)
- Closed state of the demo (`FullGame`): make the whole dark panel with the card fan a button that starts the demo (the existing `speel de demo` button stays inside it as the visible label), with `aria-label="speel de demo"`.

## Part 6. Test tool: never get stuck outside the site (iPhone)

A tester on Safari for iPhone (375x622) pressed Klaar in task 2 after 26 seconds without clicking anything, then answered "Ik kan niet terug naar de site". So they wanted to look again but couldn't.

1. First reproduce it: Playwright with WebKit and the `iPhone SE` device (375x667), `?test=klant`, go to task 2, press Klaar on the home page, then try to get back to the site. Write down in the commit message what you found.
2. On the first question screen after each task, add a secondary button `terug naar de taak`. It closes the questions and shows the site and the task bar again, on the page where they were. The task time continues where it stopped. Log `task:reopen` with the task id. When they press Klaar again, they get the same questions with their answers still filled in.
3. On a phone, rename the task bar button `Klaar` to `Klaar, naar de vragen`, so it's clear it closes the site. Desktop stays `Klaar`.
4. Check the task bar on the iPhone SE size: the task text, `Klaar` and `Ik kom er niet uit` must all be visible without scrolling the bar, also with the Safari bottom bar.
5. Update the replay (`replay.ts`) if it needs to understand `task:reopen`.

## Part 7. Train-de-trainer: say what you learn

- Homepage audience card for trainers: text `Leer zelf werken met onze spellen en workshops geven.`
- Train-de-trainer page subtitle: `Leer zelf werken met onze spellen: van zelf spelen tot zelf workshops geven.`
- Menu label stays `train-de-trainer`.

## Part 8. A shorter contact form

The form is long: 7 fields plus the button, taller than one screen. In the test, asking for a date took 9 to 16 clicks or taps and up to 3.5 minutes on a phone. The form also mixes "je" and "u".

In `Contact` in `src/pages.tsx`:

1. **Coming from a workshop** (`from` is set): don't show both the `Workshop` input and the `Waar kunnen we je mee helpen?` select. Show one line instead: `Je vraagt: {from.title}` with a small `wijzig` link that brings back the select. Send the workshop title along as now.
2. **Remove the field** `Wanneer zou u het willen doen?`. The message field covers it: give `Bericht` the placeholder `Bijvoorbeeld: met hoeveel mensen en wanneer ongeveer.` and make it `rows={3}`.
3. **Keep** `Hoe heeft u ons gevonden?`, because that is exactly what the test showed matters (clients come through people). But:
   - make it `Hoe heb je ons gevonden?` (niet verplicht),
   - new options, based on the test answers: `iemand raadde het aan`, `via Ariën of iemand van InnerGames`, `via LinkedIn`, `via Google`, `op een evenement of demo`, `anders`.
4. **Je, not u**, everywhere on the contact page.
5. **Tighter spacing**: `space-y-3` instead of `space-y-4`, and inputs a bit lower (about 48px high instead of the current height), keeping a tap target of at least 44px and a visible focus ring. Labels stay above the fields.
6. **The heading** `of stuur een aanvraag`: one step smaller than the H2 `contact` on the left, so the two columns don't compete.

Result: Naam, Organisatie, E-mail, (Workshop line or the select), Bericht, Hoe heb je ons gevonden, the call-back line from part 4, verstuur. The whole form, with its heading, should fit in one screen at 1489x713, and on a phone it should take fewer taps than now.

Keep `required` on Naam, E-mail and Bericht. Keep the thank-you screen as it is. If the `wanneer` value is used anywhere (the test tool, the e-mail), remove that use too and mention it in the commit message.

## Done when

- [ ] `npm run build` passes after every part
- [ ] Homepage at 1440x647, 1489x713 and 390x699: hero fits, "waarom InnerGames" is the first section after the logos
- [ ] Every workshop card shows its theme, cards stay even
- [ ] The Elemental Five page shows the next-step strip, the buttons work, `e5:cta` is logged
- [ ] The contact form shows the call-back line, is shorter, and fits in one screen at 1489x713
- [ ] Cards are reachable with Tab and Enter, no dead clicks on cards in the tracking
- [ ] On iPhone SE in WebKit: you can always get back from the questions to the task
- [ ] Screenshots before and after of the homepage, a workshop card, the game page and the test on a phone in `docs/screens/round-7/`

Commit messages, one per part:

1. `homepage: waarom InnerGames section and clearer hero text`
2. `workshop cards: what each workshop is about`
3. `elemental five: next step after playing`
4. `contact: say that Ariën calls back`
5. `real links on cards, four games, demo panel clickable`
6. `test: back to the task from the questions, iPhone fix`
7. `train-de-trainer: say what you learn`
8. `contact: shorter form, je instead of u`

Add this file in the first commit.
