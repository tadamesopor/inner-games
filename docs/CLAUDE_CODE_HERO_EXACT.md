# Claude Code task: hero table, exact values

Read this whole file first. Work on the branch `round-7`. Don't push. One commit.

Do not add `Co-Authored-By` or any Claude/AI attribution lines to commits.

The earlier attempts guessed positions. These values were tested in a real browser at 1489x713, 1920x960 and 390x699. Use them exactly, don't invent your own. The target result is `docs/screens/round-7/hero_target_1489.png`.

All changes are in `HeroNew` in `src/pages.tsx`.

## 1. `TABLE`: replace the whole object with exactly this

```ts
const TABLE = {
  ws: { at: '0,20,-4', pile: '0,10,-4', w: 350 },
  box: { at: '455,10,7', pile: '470,0,7', w: 150 },
  tafel: { at: '445,385,5', pile: '400,210,5', w: 200 },
  e5: { at: '30,400,-3', pile: '150,250,-3', w: 185 },
}
```

## 2. The two prints: swap the photos

The key `ws` is now the big workshop photo, the key `tafel` is now the small selfie:

```tsx
{print('ws', PHOTOS.homeHero, 'midden in een workshop')}
...
{print('tafel', WORKSHOPS[0].photo, 'energiek team!')}
```

`PHOTOS.tafel` (the office) is no longer used in the hero.

## 3. The three labels: exactly these `data-at` values

```tsx
<button ... data-for="ws" data-at="205,350" ...>bekijk de workshops →</button>
<button ... data-for="box" data-at="430,250" ...>bekijk de spellen →</button>
<button ... data-for="e5" data-at="250,560" ...>speel het spel →</button>
```

## 4. The phone swipe row: the first tile (`t.key === 'ws'`)

Use the workshop photo there too:

```tsx
<img src={`${PHOTOS.homeHero}-800.webp`} srcSet={`${PHOTOS.homeHero}-400.webp 400w, ${PHOTOS.homeHero}-800.webp 800w`} sizes="260px" alt="" width={800} height={600} />
<span className="ig-swipe__caption">midden in een workshop</span>
```

## 5. The kicker "inner growth for outer change"

If it is there (added on this branch): not yellow on orange, that fails contrast. Use `text-lead font-semibold text-white` (or the cream token), same left edge as the title. If it makes the hero too tall at 1440x647, keep it but reduce the gap under it, don't remove it.

## 6. Don't change

The hero title, the subtitle that is on `round-7` now, the buttons, `hero.css`, `hero.js`, the waves, the drag behaviour.

## 7. Check

Build, open the homepage at 1489x713 and 1920x960, take screenshots, and compare with `docs/screens/round-7/hero_target_1489.png`:

- the workshop photo is top left on the table and the biggest object
- the selfie is small, bottom right
- no label overlaps a photo, each curly arrow points at its own object

Save the screenshots as `docs/screens/round-7/hero_after_1489.png` and `hero_after_1920.png`.

Commit: `hero: workshop photo first and biggest, exact table values`
