import { useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { initBoxscene, initHeroTable, initHeroWaves, initSpeelpad } from './motion'
import { ALT, AUD_LABEL, AUDS, BRIGHT, CLIENTS, GAMES, LOCATION, PHOTOS, PROJECTS, QUOTE, WORKSHOPS, type Aud, type Workshop as WS } from './data'
import { MEMBERS, PILLARS } from './team'
import { playE5 } from './shop'
import { AudIcon, CardLink, chip, LEGAL, Todo, Btn, ClientStrip, ContactCta, Ctx, H1, H2, Header, PageHero, Photo, Section, SHOW_PLACEHOLDERS, Tag, btnLink, useMotion } from './wf'

// TODO Ariën: check the hero title and subtitle (draft from the midterm: say what InnerGames does).
// the workshops in data.ts take 1,5 to 4 uur (energiek team is 3 sessions of 4 uur), not "2 tot 3 uur".
// round 7: 3 of 8 testers missed what InnerGames is and why it exists, so the hero starts with the why
const HERO = {
  title: 'workshops met spellen voor teams en klassen',
  // the why first: the line of the team page. the kicker is the InnerGames motto
  // TODO Ariën: check the hero kicker and subtitle
  kicker: 'inner growth for outer change',
  sub: 'Een spel haalt de rem eraf. In onze workshops speelt je groep, kijkt terug en ontdekt wat er speelt. 1,5 tot 4 uur, bij jullie of in Eindhoven.',
}

// TODO Ariën: is this his own number and address, or the general InnerGames ones? (now the ones from innergames.nl)
const ARIEN = MEMBERS.find((m) => m.first === 'Ariën')!

const CONTACT = {
  phone: '+31 (0)6 – 215 27 855',
  tel: 'tel:+31621527855',
  whatsapp: 'https://wa.me/31621527855',
  email: 'info@innergames.nl',
}

function AudTags({ aud }: { aud: Aud[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {aud.map((a) => (
        <Tag key={a} tone="cream">{AUD_LABEL[a]}</Tag>
      ))}
    </div>
  )
}

// what a workshop is about, on the card and under the title of the workshop page
function Theme({ w, className = '' }: { w: WS; className?: string }) {
  return (
    <p className={`ig-card__meta ${className}`}>
      over: <span className="font-semibold text-ig-ink">{w.theme}</span>
    </p>
  )
}

function WorkshopCard({ w }: { w: WS }) {
  const { go } = useContext(Ctx)
  return (
    // round 7: the whole card is the title link (CardLink), no onClick on the article, so the tracking sees a link
    <article className="ig-card ig-card--hot">
      <div className="ig-card__body flex flex-col">
      <div className="ig-card__media">
        <Photo src={w.photo} alt={ALT[w.photo] ?? w.title} sizes="(min-width: 1024px) 360px, 100vw" className="aspect-[4/3] w-full" />
      </div>
      <div className="flex flex-1 flex-col gap-3 px-2 pb-2 pt-4">
        <AudTags aud={w.aud} />
        <Theme w={w} />
        <h3 className="ig-card__title"><CardLink page="workshop" id={w.slug}>{w.title}</CardLink></h3>
        <p className="ig-card__text">{w.tagline}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div>
            <p className="ig-card__meta">{w.duration} · {w.group}</p>
            <p className="mt-0.5 text-body font-semibold text-ig-ink">{w.price}</p>
          </div>
          <button
            className="relative z-10 inline-flex min-h-11 shrink-0 items-end border-b-2 border-ig-orange pb-0.5 text-body font-semibold text-ig-ink"
            onClick={() => go('workshop', w.slug)}
          >
            bekijk →
          </button>
        </div>
      </div>
      </div>
    </article>
  )
}

// the speelpad: the drawn game path with the pawn, behind the homepage blocks. sections inside without
// a background of their own let the line through; sections with a colour hide it, like a tunnel
function Speelpad({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => (ref.current ? initSpeelpad(ref.current) : undefined), [])
  return (
    <div ref={ref} className="ig-bg-speelpad bg-ig-cream">
      {children}
    </div>
  )
}

// the homepage hero: orange with yellow waves (src/motion/hero.js). left the title, one sentence and one
// button. right a table with two session photos and two of our games: drag them around, and three curly
// arrows show where you can go from there. on a phone it's a still pile with the three labels as buttons.
// TODO Ariën: check the three steps
const HOW: [string, string][] = [
  ['vertel ons over je groep', 'Wie zijn jullie, hoe groot is de groep en wat wil je bereiken? Via het formulier, WhatsApp of de telefoon.'],
  ['we stellen samen een sessie samen', 'We kiezen samen de workshop of het spel dat past, en stemmen het af op jouw groep.'],
  ['we komen spelen', 'Op jullie locatie of bij ons in Eindhoven. Daarna kijken we samen terug.'],
]

// what lies on the table. at = place on desktop, pile = place on a phone, both in the 640px design frame
// (x, y, tilt). w = width in design px. no object covers more than about 20% of another
const TABLE = {
  // round 7: the workshop photo is the first thing you see and clearly the biggest, the energiek team! selfie
  // is small, bottom right. values tested in a browser at 1489x713, 1920x960 and 390x699 (docs/CLAUDE_CODE_HERO_EXACT.md)
  ws: { at: '0,20,-4', pile: '0,10,-4', w: 350 },
  box: { at: '455,10,7', pile: '470,0,7', w: 150 },
  tafel: { at: '445,385,5', pile: '400,210,5', w: 200 },
  e5: { at: '30,400,-3', pile: '150,250,-3', w: 185 },
}

function HeroNew() {
  const { go } = useContext(Ctx)
  const waves = useMotion<SVGSVGElement>(initHeroWaves)
  const table = useMotion<HTMLDivElement>(initHeroTable)
  const e5 = GAMES[0]
  const print = (key: 'ws' | 'tafel', src: string, caption: string) => (
    <figure className="ig-table__item ig-table__print" data-key={key} data-at={TABLE[key].at} data-pile={TABLE[key].pile} style={{ '--w': TABLE[key].w } as CSSProperties}>
      <img src={`${src}-800.webp`} srcSet={`${src}-400.webp 400w, ${src}-800.webp 800w`} sizes="260px" alt={ALT[src]} width={800} height={600} draggable={false} />
      <figcaption>{caption}</figcaption>
    </figure>
  )
  return (
    <Section id="A" label="hero" className="ig-hero ig-section--rounded bg-ig-orange pb-16! text-white @3xl:pb-24!" note="oranje + gele golven · foto's en spellen op tafel">
      <svg ref={waves} className="ig-hero__waves" viewBox="0 0 1600 800" preserveAspectRatio="xMidYMid slice" aria-hidden />
      <div className="ig-hero__body grid items-center gap-12 @6xl:grid-cols-[minmax(0,520px)_1fr] @6xl:gap-12">
        <div className="max-w-[640px]">
          {/* white on orange only passes as large text, so everything here is big */}
          <p className="mb-[clamp(8px,1.6vh,14px)] text-lead font-semibold text-ig-cream">{HERO.kicker}</p>
          <h1 className="text-display font-bold tracking-tight">{HERO.title}</h1>
          {/* the gaps shrink on a short screen, so title, text and both buttons fit in the first screen */}
          <p className="mt-[clamp(16px,3.5vh,32px)] text-lead leading-snug">{HERO.sub}</p>
          {/* two buttons only: what we do, and who you talk to */}
          <div className="mt-[clamp(20px,4.5vh,40px)] flex flex-wrap gap-3">
            <Btn split variant="light" onClick={() => go('workshops')}>bekijk de workshops</Btn>
            <Btn variant="ghostLight" className="normal-case!" onClick={() => go('contact')}>plan een gesprek met Ariën</Btn>
          </div>
        </div>
        <div ref={table} className="ig-table">
          {print('ws', PHOTOS.homeHero, 'midden in een workshop')}
          <img className="ig-table__item ig-table__cutout" data-key="box" data-at={TABLE.box.at} data-pile={TABLE.box.pile} style={{ '--w': TABLE.box.w } as CSSProperties} src="/assets/img/games/sociality-box.webp" alt="De doos van het spel Sociality" width={398} height={459} draggable={false} />
          {print('tafel', WORKSHOPS[0].photo, 'energiek team!')}
          <img className="ig-table__item ig-table__cutout" data-key="e5" data-at={TABLE.e5.at} data-pile={TABLE.e5.pile} style={{ '--w': TABLE.e5.w } as CSSProperties} src={`${e5.photo}-800.webp`} srcSet={`${e5.photo}-400.webp 400w, ${e5.photo}-800.webp 800w`} sizes="260px" alt={ALT[e5.photo]} width={800} height={800} draggable={false} />
          <div className="ig-table__labels">
            <button type="button" className="ig-table__label" data-for="ws" data-at="205,350" onClick={() => go('workshops')}>bekijk de workshops →</button>
            <button type="button" className="ig-table__label" data-for="box" data-at="430,250" onClick={() => go('games')}>bekijk de spellen →</button>
            <button type="button" className="ig-table__label" data-for="e5" data-at="250,560" onClick={() => playE5(go)}>speel het spel →</button>
          </div>
        </div>
        {/* on a phone: no table but a row you swipe through. one object per tile, with its curly arrow and label */}
        <div className="ig-swipe" aria-label="waar wil je heen?">
          {[
            { key: 'ws', label: 'bekijk de workshops', to: () => go('workshops') },
            { key: 'box', label: 'bekijk de spellen', to: () => go('games') },
            { key: 'e5', label: 'speel het spel', to: () => playE5(go) },
          ].map((t) => (
            <button key={t.key} type="button" className={`ig-swipe__tile ig-swipe__tile--${t.key}`} onClick={t.to}>
              <span className="ig-swipe__stage" aria-hidden>
                {t.key === 'ws' && (
                  <span className="ig-table__print ig-swipe__print">
                    <img src={`${PHOTOS.homeHero}-800.webp`} srcSet={`${PHOTOS.homeHero}-400.webp 400w, ${PHOTOS.homeHero}-800.webp 800w`} sizes="260px" alt="" width={800} height={600} />
                    <span className="ig-swipe__caption">midden in een workshop</span>
                  </span>
                )}
                {t.key === 'box' && <img className="ig-swipe__cutout" src="/assets/img/games/sociality-box.webp" alt="" width={398} height={459} />}
                {t.key === 'e5' && <img className="ig-swipe__cutout" src={`${e5.photo}-800.webp`} srcSet={`${e5.photo}-400.webp 400w, ${e5.photo}-800.webp 800w`} sizes="260px" alt="" width={800} height={800} />}
              </span>
              <svg className="ig-swipe__arrow" viewBox="0 0 48 64" aria-hidden>
                <path d="M26 3C12 14 10 30 22 32c10 2 10-10 2-9-9 1-10 16 0 34" />
                <path d="M16 50l8 8 7-9" />
              </svg>
              <span className="ig-table__label ig-swipe__label">{t.label} →</span>
            </button>
          ))}
        </div>
      </div>
    </Section>
  )
}

// file -> width / height of the cut-out logo, so each keeps its own shape
const PROOF: Record<string, number> = { asml: 108 / 52, fontys: 122 / 77, han: 90 / 77, summa: 155 / 76 }

// hero lab B, foto: one big workshop photo behind the text, with a dark gradient from the left so the text
// stays readable. sizes, colours and spacing from the mock-up (docs/hero-lab/hero_mockups_reference.html, #B).
// the client logos sit in the hero, in white; ProofStrip is only shown under it on a phone.
// phone: the photo on top, the text on an ink block under it. WP: colour section with a background image
function HeroFoto() {
  const { go } = useContext(Ctx)
  const src = PHOTOS.homeHero
  const proof = CLIENTS.filter((c) => c.file in PROOF)
  return (
    <Section id="A" label="hero: foto" className="ig-hero flex flex-col bg-ig-ink pb-0! text-white [--focus:var(--ig-cream)] @max-[640px]:px-0 @max-[640px]:pt-0! @min-[640px]:min-h-svh @min-[640px]:pt-[150px]!" innerClassName="flex flex-1 flex-col" note="grote foto achter de tekst · logo's in wit">
      <div className="relative h-[45svh] @min-[640px]:absolute @min-[640px]:inset-0 @min-[640px]:h-auto">
        <img src={`${src}-1600.webp`} srcSet={`${src}-800.webp 800w, ${src}-1600.webp 1600w`} sizes="100vw" alt={ALT[src]} width={1600} height={1200} className="absolute inset-0 h-full w-full object-cover object-[center_30%] @min-[640px]:object-[center_35%]" />
        <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(42,24,16,.82)_0%,rgba(42,24,16,.55)_45%,rgba(42,24,16,.05)_75%)] @min-[640px]:block" aria-hidden />
        <p className="absolute bottom-3 right-4 text-[15px] opacity-85 @min-[640px]:bottom-[30px] @min-[640px]:right-[40px]">Ariën tijdens een workshop</p>
      </div>
      <div className="relative px-(--side-pad) py-8 @min-[640px]:w-[640px] @min-[640px]:max-w-full @min-[640px]:p-0">
        {/* the yellow kicker passes contrast here: it lies on the dark side of the gradient (or the ink block) */}
        <p className="text-[19px] font-semibold tracking-[.02em] text-ig-yellow">{HERO.kicker}</p>
        <h1 className="mb-[22px] mt-[14px] text-[40px] font-bold leading-[1.02] tracking-[-.02em] @min-[640px]:text-[64px]">{HERO.title}</h1>
        <p className="max-w-[560px] text-[19px] leading-[1.45] @min-[640px]:text-[21px]">{HERO.sub}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Btn split variant="light" onClick={() => go('workshops')}>bekijk de workshops</Btn>
          <Btn variant="ghostLight" className="normal-case! bg-[rgba(42,24,16,.35)]! focus-visible:outline-ig-cream!" onClick={() => go('contact')}>plan een gesprek met Ariën</Btn>
        </div>
      </div>
      {/* the logos in the hero, white. on a phone ProofStrip under the hero has them */}
      <div className="relative mt-auto hidden items-center gap-[34px] pb-[34px] pt-10 @min-[640px]:flex">
        <p className="text-[15px] font-semibold opacity-80">o.a. gespeeld met</p>
        <ul className="flex items-center gap-[34px]" aria-label="opdrachtgevers">
          {proof.map((c) => (
            <li key={c.file}>
              <img src={`/assets/img/clients/${c.file}.png`} alt={c.name} className="h-[22px] w-auto opacity-85 [filter:brightness(0)_invert(1)]" style={{ aspectRatio: PROOF[c.file] }} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}

// hero lab C, split: kies je groep. two halves, team and klas, each with its own photo, gradient and button,
// and a cream strip with the one line about InnerGames and the way in for trainers. sizes, colours and
// spacing from the mock-up (docs/hero-lab/hero_mockups_reference.html, #C). the visible titles are h2, the
// page h1 is there for screen readers. phone: the halves stacked, then the strip. WP: two columns with a
// background image each, and a colour section for the strip
// TODO Ariën: check the texts of the two halves
const SPLIT = [
  {
    key: 'team',
    photo: WORKSHOPS.find((w) => w.slug === 'ontdek-jouw-drijfveren')!.photo,
    shade: 'bg-[linear-gradient(0deg,rgba(200,68,19,.92),rgba(200,68,19,.2)_70%)]',
    title: 'voor je team',
    text: 'Workshops die je team dichter bij elkaar brengen. Spelen, terugkijken, bewegen.',
    cta: 'workshops voor organisaties',
    aud: 'organisaties',
  },
  {
    key: 'klas',
    photo: WORKSHOPS.find((w) => w.slug === 'de-klimaat-collage')!.photo,
    shade: 'bg-[linear-gradient(0deg,rgba(42,24,16,.85),rgba(42,24,16,.15)_70%)]',
    title: 'voor je klas',
    text: 'Spellen en lessen voor mbo en hbo, over klimaat, kansen en jezelf.',
    cta: 'workshops voor onderwijs',
    aud: 'onderwijs',
  },
] as const

function HeroSplit() {
  const { go } = useContext(Ctx)
  return (
    <Section id="A" label="hero: split" className="ig-hero flex flex-col bg-ig-ink p-0! text-white [--focus:var(--ig-cream)] @min-[640px]:min-h-svh" innerClassName="flex flex-1 flex-col max-w-none!" note="kies je groep: team of klas · strook voor trainers">
      <h1 className="sr-only">{HERO.title}</h1>
      <div className="grid flex-1 @min-[640px]:grid-cols-2">
        {SPLIT.map((h, i) => (
          <div key={h.key} className="relative flex min-h-[50svh] flex-col justify-end overflow-hidden">
            <img src={`${h.photo}-1600.webp`} srcSet={`${h.photo}-800.webp 800w, ${h.photo}-1600.webp 1600w`} sizes="(min-width: 640px) 50vw, 100vw" alt={ALT[h.photo] ?? ''} width={1600} height={1200} className="absolute inset-0 h-full w-full object-cover" />
            <div className={`absolute inset-0 ${h.shade}`} aria-hidden />
            {/* the left text starts at the edge of the menu, the right one 64px into its half. 40px above the strip */}
            <div className={`relative w-[560px] max-w-full px-(--side-pad) pb-10 @min-[640px]:pr-0 ${i === 0 ? '@min-[640px]:pl-[max(var(--side-pad),calc(50cqi-640px))]' : '@min-[640px]:pl-16'}`}>
              <h2 className="mb-[14px] text-[40px] font-bold lowercase leading-[1.02] tracking-[-.02em] @min-[640px]:text-[56px]">{h.title}</h2>
              <p className="mb-[22px] max-w-[470px] text-[19px] leading-[1.4]">{h.text}</p>
              <Btn split variant="light" onClick={() => go('workshops', h.aud)}>{h.cta}</Btn>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-ig-cream px-(--side-pad) text-[17px] text-ig-ink">
        <div className="mx-auto flex min-h-14 max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2 [--focus:var(--ig-ink)]">
          <p><b className="text-ig-orange-text">InnerGames</b> · workshops met spellen, vanuit Eindhoven. Een spel haalt de rem eraf.</p>
          <p>
            trainer of coach?{' '}
            <button type="button" onClick={() => go('trainer')} className="inline-flex min-h-11 items-center font-bold text-ig-orange-text">leer zelf werken met onze spellen →</button>
          </p>
        </div>
      </div>
    </Section>
  )
}

/** a calm strip right under the hero: a few clients, in one ink tone, on cream */
function ProofStrip() {
  const proof = CLIENTS.filter((c) => c.file in PROOF)
  return (
    <div className="bg-ig-cream px-5 pb-6 @3xl:px-16 [--ig-next-pad:28px]">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-10 gap-y-4">
        <p className="text-body font-semibold text-ig-ink/70">o.a. gespeeld met</p>
        <ul className="flex flex-wrap items-center gap-x-10 gap-y-4" aria-label="opdrachtgevers">
          {proof.map((c) => (
            <li key={c.file}>
              <img src={`/assets/img/clients/${c.file}.png`} alt={c.name} className="ig-proof-logo" style={{ height: c.h * 0.5, aspectRatio: PROOF[c.file] }} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function Home() {
  const { go, hero } = useContext(Ctx)
  const box = useMotion<HTMLDivElement>(initBoxscene)
  const e5 = GAMES[0]
  const [laptop, setLaptop] = useState(false)
  // photo: a real InnerGames photo from a workshop for that group. texts short, so the cards stay even
  const audCards: { key: Aud; text: string; cta: string; photo: string; act: () => void }[] = [
    { key: 'onderwijs', text: 'Spellen en lessen voor in de klas.', cta: 'workshops voor onderwijs', photo: WORKSHOPS[7].photo, act: () => go('workshops', 'onderwijs') },
    { key: 'organisaties', text: 'Workshops die je team dichter bij elkaar brengen.', cta: 'workshops voor organisaties', photo: WORKSHOPS[0].photo, act: () => go('workshops', 'organisaties') },
    { key: 'trainers', text: 'Leer zelf werken met onze spellen en workshops geven.', cta: 'train-de-trainer', photo: WORKSHOPS[5].photo, act: () => go('trainer') },
  ]
  return (
    <>
      <Header active="home" tone={hero === 'oud' ? 'cream' : 'hero'} />
      {/* the hero lab (wf.tsx HEROES) */}
      {hero === 'tafel' && <HeroNew />}
      {hero === 'split' && <HeroSplit />}
      {hero === 'foto' && <HeroFoto />}
      {/* option B (round 3): text on cream, the photo in its own box */}
      {hero === 'oud' && (
      <Section id="A" label="hero" className="bg-ig-cream" note="tekst op crème · foto in een eigen kader rechts">
        <div className="grid items-center gap-8 @3xl:grid-cols-[1.05fr_1fr] @3xl:gap-14">
          <div>
            <p className="mb-5 text-body font-medium">spelen om te leren · spelen om te groeien</p>
            <H1 className="max-w-4xl">inner growth for outer change.</H1>
            <p className="mt-6 max-w-xl text-lead leading-snug">
              Spelen is een mooie manier om te leren, te veranderen, om jezelf te ontwikkelen, om jezelf te leren kennen en te groeien.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Btn split variant="dark" onClick={() => go('workshops')}>boek een workshop</Btn>
              <Btn variant="ghost" onClick={() => go('preview', 'elemental-five-compleet')}>speel een preview</Btn>
            </div>
          </div>
          <Photo src={PHOTOS.homeHero} alt={ALT[PHOTOS.homeHero]} sizes="(min-width: 1024px) 50vw, 100vw" eager className="aspect-[4/3] w-full rounded-box @3xl:aspect-[5/4]" />
        </div>
      </Section>
      )}

      {/* under the foto hero the logos are in the hero itself, except on a phone */}
      {hero === 'foto' ? <div className="@min-[640px]:hidden"><ProofStrip /></div> : <ProofStrip />}

      <Speelpad>
      {/* round 7: why InnerGames exists, right under the logos. testers missed it, the old site had it.
          the same look as "zo werkt het", the three cards are the pillars of the team page */}
      <Section id="W" label="waarom InnerGames" stop note="waarom · drie pijlers van de teampagina">
        <div className="grid gap-10 @4xl:grid-cols-[1fr_2fr]">
          <div>
            <H2>waarom InnerGames</H2>
            {/* TODO Ariën: check the "waarom InnerGames" text */}
            <p className="mt-4 max-w-md text-lead leading-snug">
              Een spel haalt de rem eraf. Wie speelt, laat zien hoe hij of zij echt in elkaar zit. Daarom maken we spellen en workshops waarin je speelt, terugkijkt en beweegt. Zo leren teams, klassen en trainers iets over zichzelf en over elkaar.
            </p>
            <p className="mt-4 text-lead font-semibold">inner growth for outer change.</p>
            <Btn variant="ghost" className="mt-7 normal-case!" onClick={() => go('team')}>ontmoet Ariën en het team →</Btn>
          </div>
          <ul className="grid gap-5 self-start @3xl:grid-cols-3">
            {PILLARS.map(([t, d]) => (
              <li key={t} className="ig-card ig-card--still ig-card--text">
                <div className="ig-card__body">
                  <h3 className="ig-card__title">{t}</h3>
                  <p className="ig-card__text mt-2">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="B" label="drie doelgroepen" stop note="onderwijs · organisaties · trainers">
        <H2 className="max-w-2xl">waar kom jij voor?</H2>
        <div className="ig-grid mt-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))' }}>
          {audCards.map((c) => (
            <div key={c.key} className="ig-card">
              <div className="ig-card__body flex flex-col">
                <div className="ig-card__media">
                  <Photo src={c.photo} alt="" sizes="(min-width: 1024px) 300px, 100vw" className="aspect-[4/3] w-full" />
                </div>
                <div className="flex flex-1 flex-col gap-3 px-2 pb-2 pt-4">
                  <div className="flex items-center gap-3">
                    <AudIcon aud={c.key} className="h-10! w-10! [&_svg]:h-5 [&_svg]:w-5" />
                    <h3 className="ig-card__title">{AUD_LABEL[c.key]}</h3>
                  </div>
                  <p className="ig-card__text min-h-[2lh]">{c.text}</p>
                  <Btn variant="ghost" className="mt-auto whitespace-nowrap px-4!" onClick={c.act}>{c.cta} →</Btn>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* the game, right under the routes: at the midterm nobody found the demo. the box scene: the game
          lands next to the text while you scroll (src/motion/boxscene.css).
          on a phone (under 640px) the game isn't ready yet: the button offers to mail the link instead */}
      <Section id="D" label="speel het spel" className="ig-section--rounded bg-ig-yellow pb-0!" innerClassName="ig-boxscene" innerRef={box} note="de demo van the elemental five · op een telefoon: stuur de link">
          <div className="ig-boxscene__text">
            <H2>speel 2 minuten the elemental five</H2>
            <p className="mt-5 max-w-lg text-lead leading-snug">Ontdek in een paar minuten welk element bij jou past. Geen test, gewoon voelen en kiezen.</p>
            <div className="mt-8">
              <Btn split variant="dark" className="@max-[640px]:hidden!" onClick={() => playE5(go)}>speel het spel</Btn>
              <Btn split variant="dark" className="@min-[640px]:hidden!" onClick={() => setLaptop(true)}>bekijk op een laptop</Btn>
            </div>
            {laptop && (
              <div role="status" className="mt-5 max-w-md rounded-box bg-white p-5 shadow-soft @min-[640px]:hidden">
                <p className="text-body">Het spel werkt nu nog het best op een laptop of tablet.</p>
                <a
                  href={`mailto:?subject=${encodeURIComponent('The Elemental Five van InnerGames')}&body=${encodeURIComponent(`Speel het spel op een laptop of tablet: ${location.origin}/spellen/elemental-five-compleet`)}`}
                  className={`${btnLink} mt-4`}
                >
                  stuur mij de link
                </a>
              </div>
            )}
          </div>
          <div className="ig-boxscene__stage aspect-square!">
            <img className="ig-boxscene__box" src={`${e5.photo}-800.webp`} srcSet={`${e5.photo}-400.webp 400w, ${e5.photo}-800.webp 800w, ${e5.photo}-1600.webp 1200w`} sizes="420px" alt={ALT[e5.photo]} width={1200} height={1200} loading="lazy" />
            <span className="ig-boxscene__shadow" aria-hidden />
          </div>
      </Section>

      <Section id="C" label="uitgelichte workshops" stop note="3 van 9 · link naar overzicht">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <H2>uit onze sessies</H2>
          <Btn variant="ghost" onClick={() => go('workshops')}>alle 9 workshops →</Btn>
        </div>
        <div className="ig-grid">
          {[WORKSHOPS[0], WORKSHOPS[3], WORKSHOPS[7]].map((w) => <WorkshopCard key={w.slug} w={w} />)}
        </div>
      </Section>

      {/* zo werkt het: what happens after you click "boek een workshop". a stop on the speelpad */}
      <Section id="ZO" label="zo werkt het" stop note="drie stappen voor een workshop">
        <div className="grid gap-10 @4xl:grid-cols-[1fr_2fr]">
          <div>
            <H2>zo werkt het</H2>
            <p className="mt-4 max-w-sm text-lead leading-snug">Een workshop boeken gaat in drie stappen.</p>
            <Btn split variant="dark" className="mt-7" onClick={() => go('contact')}>vertel over je groep</Btn>
          </div>
          <ol className="grid gap-5 @3xl:grid-cols-3">
            {HOW.map(([t, d], i) => (
              <li key={t} className="ig-card ig-card--still ig-card--text">
                <div className="ig-card__body">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ig-orange text-lead font-bold text-ig-ink">{i + 1}</span>
                  <h3 className="ig-card__title mt-4">{t}</h3>
                  <p className="ig-card__text mt-2">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* the quote that was here was an example, not a real one: never show that as real in a test.
          TODO Ariën: a real quote from a participant or client, with name and organisation (with permission) */}
      {SHOW_PLACEHOLDERS && (
        <Section id="E" label="quote" className="bg-white" note="echte quote volgt">
          <Todo className="mx-auto max-w-3xl text-center">Hier komt een echte quote van een deelnemer of opdrachtgever, met naam en organisatie.</Todo>
        </Section>
      )}

      <ClientStrip />

      <Section id="F" label="team-teaser" stop note="verwijst naar ons team">
        <div className="grid items-center gap-10 @3xl:grid-cols-[1fr_1.3fr]">
          <div>
            <H2>vijf spelers, één idee</H2>
            <p className="mt-4 max-w-md text-lead">Een serieuze organisatie die speelse dingen doet, vanuit Eindhoven.</p>
            <Btn variant="dark" className="mt-7" onClick={() => go('team')}>ontmoet het team →</Btn>
          </div>
          <div className="flex gap-4">
            {MEMBERS.slice(0, 3).map((m) => (
              <div key={m.first} className="ig-card ig-card--still flex-1">
                <div className="ig-card__body">
                <div className="ig-card__media aspect-[3/4]">
                  {m.photo ? (
                    <Photo src={m.photo} alt={m.first} sizes="200px" className="h-full w-full" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-ig-cream text-meta text-ig-ink/70">foto volgt</div>
                  )}
                </div>
                <p className="px-1 pt-2 text-meta font-semibold">{m.first}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>
      </Speelpad>

      <ContactCta />
    </>
  )
}

const TABS: ('alle' | Aud)[] = ['alle', ...AUDS]

export function Workshops() {
  const { sel } = useContext(Ctx)
  const [f, setF] = useState<'alle' | Aud>((AUDS as string[]).includes(sel) ? (sel as Aud) : 'alle')
  const list = WORKSHOPS.filter((w) => f === 'alle' || w.aud.includes(f))
  return (
    <>
      <Header active="workshops" tone="cream" />
      <PageHero
        id="A"
        label="paginakop"
        kicker="sessies en workshops"
        title="sessies en workshops"
        sub="Negen sessies waarin je speelt, reflecteert en beweegt. Voor teams, klassen en trainers."
        photo={BRIGHT.workshops}
        alt={ALT[BRIGHT.workshops]}
        tone="cream"
      />
      <Section id="B" label="overzicht + filter" className="bg-white" note="filter op doelgroep · kaart → detailpagina">
        <h2 className="sr-only">alle workshops</h2>
        <div className="mb-8 flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter op doelgroep">
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={f === t}
              onClick={() => setF(t)}
              className={chip(f === t)}
            >
              {t}
            </button>
          ))}
          <span className="ml-auto text-meta text-ig-ink/70">{list.length} van {WORKSHOPS.length}</span>
        </div>
        <div className="ig-grid">
          {list.map((w) => <WorkshopCard key={w.slug} w={w} />)}
        </div>
      </Section>
      <ContactCta />
    </>
  )
}

const EXPECT: [string, string][] = [
  ['kennismaking', 'We bespreken je groep, wat je wilt bereiken en wat er speelt.'],
  ['sessie op maat', 'We stemmen de workshop af op jouw groep en komen spelen.'],
  ['nagesprek', 'We kijken samen terug: wat werkte, en wat neem je mee?'],
]

export function Workshop() {
  const { sel, go } = useContext(Ctx)
  const w = WORKSHOPS.find((x) => x.slug === sel) ?? WORKSHOPS[0]
  const game = GAMES.find((g) => g.slug === w.gameSlug)
  const others = WORKSHOPS.filter((x) => x.slug !== w.slug && x.aud.some((a) => w.aud.includes(a))).slice(0, 3)
  const facts = [
    ['duur', w.duration],
    ['groepsgrootte', w.group],
    ['prijs', w.price],
    ['locatie', LOCATION],
    // extra facts only show up when we know them (no "n.t.b.")
    ...(w.method ? [['methode', w.method]] : []),
    ...(w.host ? [['begeleid door', w.host]] : []),
    ...(w.madeBy ? [['ontwikkeld door', w.madeBy]] : []),
  ]
  const wide = ['locatie', 'methode', 'begeleid door', 'ontwikkeld door']
  return (
    <>
      <Header active="workshop" />
      <Section id="A" label="workshop-kop" className="bg-white" note="titel + feiten + boekknop boven de vouw">
        <button onClick={() => go('workshops')} className="mb-1 inline-flex min-h-11 items-center text-body underline">← alle workshops</button>
        <div className="grid items-center gap-8 @3xl:grid-cols-[1.2fr_1fr] @3xl:gap-14">
          <div>
            <AudTags aud={w.aud} />
            {/* the gaps shrink on a short screen, so the facts and the button stay above the fold */}
            <H1 className="mt-[clamp(12px,2.5vh,20px)]">{w.title}</H1>
            <Theme w={w} className="mt-2" />
            <p className="mt-[clamp(12px,2.5vh,20px)] max-w-xl text-lead leading-snug">{w.tagline}</p>
            <dl className="mt-[clamp(16px,3vh,24px)] grid grid-cols-2 gap-[clamp(8px,1.6vh,12px)] rounded-box bg-ig-cream p-4 text-meta">
              {facts.map(([k, v]) => (
                <div key={k} className={wide.includes(k) ? 'col-span-2' : ''}>
                  <dt className="text-ig-ink/70">{k}</dt>
                  <dd className="text-body font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-[clamp(16px,3vh,24px)] flex flex-wrap gap-3">
              <Btn split variant="primary" onClick={() => go('contact', w.slug)}>vraag deze workshop aan</Btn>
              {game && <Btn variant="ghost" onClick={() => go('game', game.slug)}>bekijk het spel</Btn>}
            </div>
          </div>
          <Photo src={w.photo} alt={ALT[w.photo] ?? w.title} eager className="h-64 w-full rounded-box @3xl:h-[clamp(320px,64vh,460px)]" />
        </div>
      </Section>

      <Section id="B" label="verhaal" className="bg-ig-cream" note="lopende tekst + voor wie">
        <div className="grid gap-12 @3xl:grid-cols-[1.2fr_1fr]">
          <div className="space-y-5 text-lead leading-relaxed">
            <H2 className="mb-6">waar gaat het over?</H2>
            {w.story.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <aside className="ig-card ig-card--still ig-card--text self-start">
            <div className="ig-card__body">
              <p className="text-meta font-medium text-ig-orange-text">voor wie</p>
              <ul className="mt-4 space-y-3">
                {w.who.map((x) => (
                  <li key={x} className="flex gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-ig-orange" />{x}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </Section>

      {/* WP: icon list element, one item per step. Only for workshops where innergames.nl describes the programme */}
      {w.program && (
        <Section id="B2" label="programma" className="bg-white" note="de workshop in stappen">
          <H2>zo ziet de workshop eruit</H2>
          <ol className="mt-10 grid gap-7 @3xl:grid-cols-3">
            {w.program.map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ig-orange font-bold text-ig-ink">{i + 1}</span>
                <div>
                  <h3 className="text-lead font-semibold leading-tight">{t}</h3>
                  <p className="mt-2 text-body leading-relaxed text-ig-ink/80">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>
      )}

      <Section id="C" label="wat het oplevert" className={`bg-white ${w.program ? 'border-t border-ig-ink/10' : ''}`} note="drie kaarten">
        <H2>wat levert het op?</H2>
        <div className="ig-grid ig-grid--still mt-10">
          {w.gets.map(([t, d], i) => (
            <div key={t} className="ig-card ig-card--still ig-card--text">
              <div className="ig-card__body">
                <p className="text-lead text-ig-orange-text">0{i + 1}</p>
                <h3 className="ig-card__title mt-3">{t}</h3>
                <p className="ig-card__text mt-2">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* TODO Ariën: check the three steps */}
      <Section id="C2" label="dit kun je verwachten" className="bg-ig-cream" note="kennismaking · sessie op maat · nagesprek">
        {/* the second column is the case placeholder: without it, one column */}
        <div className={`grid gap-10 ${SHOW_PLACEHOLDERS ? '@4xl:grid-cols-[1fr_1.4fr]' : ''}`}>
          <div>
            <H2>dit kun je verwachten</H2>
            <ol className="mt-8 space-y-6">
              {EXPECT.map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ig-orange text-lead font-bold text-ig-ink">{i + 1}</span>
                  <div>
                    <h3 className="text-lead font-bold leading-tight">{t}</h3>
                    <p className="mt-1 text-body leading-relaxed text-ig-ink/80">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          {/* TODO Ariën: one short real case or quote per workshop (with permission) */}
          <Todo className="self-start bg-white">Hier komt een korte case of quote van een groep die {w.title} heeft gespeeld: wie, wat was de vraag, en wat het opleverde.</Todo>
        </div>
      </Section>

      <Section id="D" label="gerelateerd" className="bg-white" note="het bijbehorende spel + andere sessies">
        <div className="grid gap-12 @3xl:grid-cols-2">
          <div>
            <h3 className="text-lead font-semibold">{game ? 'speel het zelf' : 'bij elkaar horend'}</h3>
            <div className="mt-5 space-y-4">
              {game ? (
                <button onClick={() => go('game', game.slug)} className="ig-card mt-12 block w-full text-left">
                  <span className="ig-card__body flex items-center gap-4">
                    <Photo src={game.photo} alt="" sizes="80px" contain className="h-20 w-20 shrink-0 rounded-media" />
                    <span className="ig-card__title">{game.title}</span>
                    <span className="ml-auto pr-2">→</span>
                  </span>
                </button>
              ) : (
                <p className="text-body text-ig-ink/80">Voor deze workshop is geen apart spel. Bekijk onze andere spellen.</p>
              )}
              <Btn variant="ghost" onClick={() => go('games')}>alle spellen</Btn>
            </div>
          </div>
          <div>
            <h3 className="text-lead font-semibold">ook interessant</h3>
            <ul className="mt-5 divide-y divide-ig-ink/15 border-y border-ig-ink/15">
              {others.map((o) => (
                <li key={o.slug}>
                  <button onClick={() => go('workshop', o.slug)} className="flex w-full items-center justify-between px-1 py-4 text-left text-lead font-semibold hover:bg-white">
                    {o.title}<span>→</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
      <ContactCta />
    </>
  )
}

export function Projects() {
  const { go } = useContext(Ctx)
  const soc = GAMES.find((g) => g.slug === 'sociality')!
  return (
    <>
      <Header active="projects" />
      <PageHero
        id="A"
        label="paginakop"
        kicker="over ons / projecten"
        title="projecten"
        sub="Spellen en tools die we samen met organisaties en onderwijs maken. Van een vraag uit de praktijk tot iets wat je echt kunt spelen."
        photo={PROJECTS[0].photo}
        alt="Een groep test een nieuw bordspel aan tafel"
        tone="white"
      />

      {/* the main case: everything here comes from the Sociality text on innergames.nl.
          TODO Ariën: one result or quote from the HAN (only with permission) */}
      <Section id="B" label="uitgelichte case" className="bg-ig-cream" note="case: opdrachtgever · vraag · wat we maakten">
        <article className="grid gap-8 @3xl:grid-cols-[1fr_1.1fr] @3xl:gap-14">
          <Photo src={soc.photo} alt={ALT[soc.photo]} contain className="aspect-square w-full rounded-box bg-white" />
          <div className="self-center">
            <p className="text-meta font-medium text-ig-orange-text">case · met de HAN</p>
            <H2 className="mt-2">sociality</H2>
            <dl className="mt-8 space-y-6 text-lead leading-relaxed">
              <div>
                <dt className="text-meta font-semibold text-ig-ink/70">opdrachtgever</dt>
                <dd>Het lectoraat Versterken van Sociale Kwaliteit van de HAN</dd>
              </div>
              <div>
                <dt className="text-meta font-semibold text-ig-ink/70">de vraag</dt>
                <dd>Het model Sociale Kwaliteit is waardevol, maar ook abstract. Hoe oefen je het in echte situaties?</dd>
              </div>
              <div>
                <dt className="text-meta font-semibold text-ig-ink/70">wat we maakten</dt>
                <dd>Een bordspel met praktijkcasussen, gemaakt door het lectoraat samen met Ariën Kingma. Nu maken we nieuwe casussen met studenten sociaal werk.</dd>
              </div>
            </dl>
            <Btn variant="ghost" className="mt-8" onClick={() => go('game', soc.slug)}>bekijk het spel →</Btn>
          </div>
        </article>
      </Section>

      <Section id="C" label="lopende projecten" className="bg-white" note="per project: met wie · wat · stand van zaken">
        <H2>waar we nu aan werken</H2>
        <div className="ig-grid ig-grid--still mt-10">
          {PROJECTS.map((p) => (
            <article key={p.title} className="ig-card ig-card--still">
              <div className="ig-card__body flex flex-col">
              <div className="ig-card__media">
                <Photo src={p.photo} alt={ALT[p.photo] ?? ''} sizes="(min-width: 1024px) 300px, 100vw" className="aspect-[4/3] w-full" />
              </div>
              <div className="flex flex-1 flex-col gap-3 px-2 pb-2 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  <Tag tone="cream">{p.when}</Tag>
                </div>
                <h3 className="ig-card__title">{p.title}</h3>
                {p.with && <p className="ig-card__meta font-semibold text-ig-orange-text!">met {p.with}</p>}
                <p className="ig-card__text">{p.text}</p>
              </div>
              </div>
            </article>
          ))}
        </div>
      </Section>
      <ContactCta />
    </>
  )
}

const TRAIN = [
  ['spelen', 'Je ervaart zelf hoe een spel werkt, vanuit de stoel van de deelnemer.'],
  ['begeleiden', 'Je leert groepen voorbereiden, leiden en veilig afsluiten.'],
  ['ontwerpen', 'Je past een werkvorm aan op jouw doelgroep en bouwt je eigen sessie.'],
]

const TRAIN_GAMES: [string, string, 'game' | 'workshop', string][] = [
  ['The Elemental Five', 'Vijf elementen als taal voor gedrag en energie.', 'game', 'elemental-five-compleet'],
  ['Sociality', 'Het model Sociale Kwaliteit met praktijkcasussen.', 'game', 'sociality'],
  ['Kansen Keren', 'Een gesprekspel over ongelijke kansen.', 'game', 'kansen-keren'],
  ['Hoezo Raar?!', 'Een veilige ruimte om iets “raars” te delen.', 'workshop', 'hoezo-raar'],
]

export function Trainer() {
  const { go } = useContext(Ctx)
  const [open, setOpen] = useState<number | null>(0)
  const faq = [
    ['Wat kost het?', '€ 1.800 per persoon voor 8 uur.'],
    ['Hoe is het opgebouwd?', '4 uur theorie, individueel of in groepen tot 10, en 4 uur praktijk, begeleid in je eigen setting.'],
    ['Voor wie is het?', 'Voor trainers, coaches, docenten en hulpverleners die spel willen inzetten in hun werk.'],
  ]
  return (
    <>
      <Header active="trainer" tone="cream" />
      <PageHero
        id="A"
        label="paginakop"
        kicker="train-de-trainer"
        title="train-de-trainer"
        // one line: never break after the hyphens
        titleClass="whitespace-nowrap"
        // round 7: the trainer in the test didn't open this page, so the subtitle says what you learn
        sub="Leer zelf werken met onze spellen: van zelf spelen tot zelf workshops geven."
        // a group at work, not the team photo again. TODO Ariën: a photo of a train-de-trainer day
        photo={BRIGHT.trainer}
        alt={ALT[BRIGHT.trainer]}
        tone="cream"
      />
      <Section id="B" label="het aanbod" className="bg-white" note="echt aanbod: € 1.800 · 8 uur">
        <div className="grid gap-4 @3xl:grid-cols-3">
          {[
            ['prijs', '€ 1.800 per persoon'],
            ['duur', '8 uur'],
            ['opbouw', '4 uur theorie (individueel of in groepen tot 10) en 4 uur praktijk, begeleid in je eigen setting'],
          ].map(([k, v]) => (
            <div key={k} className="ig-card ig-card--still ig-card--text">
              <div className="ig-card__body">
                <p className="ig-card__meta">{k}</p>
                <p className={`mt-1 ${k === 'opbouw' ? 'text-body' : 'text-lead'} font-semibold leading-snug`}>{v}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 flex"><Btn split variant="primary" onClick={() => go('contact')}>vraag de training aan</Btn></div>
      </Section>
      <Section id="C" label="drie stappen" className="bg-ig-cream" note="spelen · begeleiden · ontwerpen">
        <H2>zo word je spelleider</H2>
        <div className="ig-grid ig-grid--still mt-10">
          {TRAIN.map(([t, d], i) => (
            <div key={t} className="ig-card ig-card--still ig-card--text">
              <div className="ig-card__body">
                <p className="text-lead text-ig-orange-text">0{i + 1}</p>
                <h3 className="ig-card__title mt-3">{t}</h3>
                <p className="ig-card__text mt-2">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section id="D" label="welke spellen leer je" className="bg-white" note="vier spellen">
        <H2>welke spellen leer je</H2>
        <div className="ig-grid">
          {TRAIN_GAMES.map(([t, d, kind, slug]) => (
            <button key={t} onClick={() => go(kind, slug)} className="ig-card ig-card--text text-left">
              <span className="ig-card__body block">
                <h3 className="ig-card__title">{t}</h3>
                <p className="ig-card__text mt-2">{d}</p>
                <p className="mt-4 text-meta font-semibold text-ig-orange-text">meer lezen →</p>
              </span>
            </button>
          ))}
        </div>
      </Section>
      <Section id="E" label="veelgestelde vragen" className="bg-ig-yellow" note="accordeon · enige gele sectie">
        <div className="grid gap-10 @3xl:grid-cols-[1fr_2fr]">
          <H2>vragen?</H2>
          <div className="border-y border-ig-ink/30">
            {faq.map(([q, a], i) => (
              <div key={q} className="border-b border-ig-ink/20 last:border-0">
                <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between py-5 text-left text-lead font-semibold">
                  {q}<span className="text-lead">{open === i ? '–' : '+'}</span>
                </button>
                {open === i && <p className="pb-5 pr-8 text-lead leading-relaxed">{a}</p>}
              </div>
            ))}
          </div>
        </div>
      </Section>
      <ContactCta />
    </>
  )
}

// the legal pages a Dutch webshop needs. the texts themselves come from Ariën (or a lawyer)
export function Legal() {
  const { sel } = useContext(Ctx)
  const title = LEGAL[sel] ?? LEGAL.voorwaarden
  return (
    <>
      <Header active="legal" />
      <Section id="A" label="juridische pagina" className="bg-white" note="dummy · tekst volgt">
        <H1>{title}</H1>
        <Todo className="mt-8 max-w-2xl">
          De tekst van het {title} komt hier. In WordPress maak je deze pagina met een sjabloon (bijvoorbeeld van de branchevereniging of een jurist) en
          vul je de gegevens van InnerGames in: KvK-nummer, btw-nummer, adres en contact.
        </Todo>
      </Section>
    </>
  )
}

export function Contact() {
  const { sel } = useContext(Ctx)
  // coming from "vraag deze workshop aan": that workshop is already filled in
  const from = WORKSHOPS.find((x) => x.slug === sel)
  const [sent, setSent] = useState(false)
  // coming from a workshop: one line 'je vraagt: ...' instead of the workshop field and the select. wijzig brings the select back
  const [ask, setAsk] = useState(!from)
  // a clear focus: 2px orange around the field (instead of the general ink outline). every field 44px, the tap target
  const input = 'mt-1 min-h-11 w-full rounded-box bg-ig-cream px-4 py-2 text-body focus-visible:outline-2! focus-visible:outline-offset-0! focus-visible:outline-ig-orange!'
  const waves = useMotion<SVGSVGElement>(initHeroWaves)
  return (
    <>
      <Header active="contact" tone="hero" />
      {/* orange with the breathing waves of the homepage hero: Ariën's card and the form lie on top, in white */}
      <Section id="A" label="contactformulier" className="ig-hero ig-section--rounded bg-ig-orange text-white" note="formulier · straks via WordPress-formulier · oranje golven">
        <svg ref={waves} className="ig-hero__waves" viewBox="0 0 1600 800" preserveAspectRatio="xMidYMid slice" data-waves="warm" aria-hidden />
        <div className="ig-hero__body mt-6 grid gap-12 @3xl:mt-12 @3xl:grid-cols-[1fr_1.1fr]">
          <div>
            <H1>contact</H1>
            {/* clients come through Ariën himself, so the page starts with him, not with a form */}
            <div className="ig-card ig-card--still mt-8 text-ig-ink">
              <div className="ig-card__body grid gap-5 p-5! @xl:grid-cols-[140px_1fr]">
                <Photo src={ARIEN.photo!} alt={`${ARIEN.first} ${ARIEN.last}`} sizes="160px" className="aspect-square w-32 rounded-media @xl:w-full" />
                <div>
                  <p className="ig-card__title">Ariën Kingma, oprichter van InnerGames</p>
                  {/* TODO Ariën: check the text and the reply time */}
                  <p className="ig-card__text mt-2">Ik denk graag met je mee. Vertel kort over je groep, dan bel of mail ik je binnen twee werkdagen.</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <a href={CONTACT.tel} className={`${btnLink} normal-case!`}>bel Ariën</a>
                    <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className={`${btnLink} normal-case!`}>stuur een WhatsApp</a>
                    <a href={`mailto:${CONTACT.email}`} className={`${btnLink} normal-case!`}>mail Ariën</a>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-8 space-y-1 text-body text-white">
              <p className="font-semibold">InnerGames</p>
              <p>Bezoekadres: Kronehoefstraat 87, 5612 HL Eindhoven</p>
              <p>Postadres: Westrik 3, 5629 CE Eindhoven</p>
              <p>{CONTACT.phone}</p>
              <p><a className="underline underline-offset-2" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
            </div>
          </div>
          {sent ? (
            <div role="status" className="self-start rounded-box bg-ig-cream p-8 text-ig-ink">
              <h2 className="text-lead font-bold">dank je!</h2>
              {/* TODO Ariën: check the response time */}
              <p className="mt-3 text-lead">We reageren binnen 2 werkdagen.</p>
              <p className="mt-4 text-meta text-ig-ink/70">(dit is een test, er is niets verzonden)</p>
            </div>
          ) : (
            <div className="self-start">
            {/* round 7: a step smaller than the page title, so the two columns don't compete */}
            <h2 className="mb-2 text-[clamp(26px,min(3cqi,4.2vh),36px)] font-bold leading-tight tracking-tight">of stuur een aanvraag</h2>
            {/* round 7: shorter, it was taller than a screen (asking for a date took up to 3,5 minutes on a phone).
                no "wanneer" field any more, the message covers it. je everywhere, not u */}
            <form name="aanvraag" onSubmit={(e) => { e.preventDefault(); setSent(true) }} className="ig-card ig-card--still ig-card--text text-ig-ink">
              <div className="ig-card__body space-y-3 @3xl:p-5!">
              {/* naam and organisatie side by side, so the whole form fits on one desktop screen */}
              <div className="grid gap-3 @xl:grid-cols-2">
                <label className="block text-body font-semibold">Naam<input required name="naam" autoComplete="name" className={input} /></label>
                <label className="block text-body font-semibold">Organisatie<input name="organisatie" autoComplete="organization" className={input} /></label>
              </div>
              <label className="block text-body font-semibold">E-mail<input required type="email" name="email" autoComplete="email" className={input} /></label>
              {ask ? (
                <label className="block text-body font-semibold">Waar kunnen we je mee helpen?
                  <select name="vraag" className={input} defaultValue={from ? 'een workshop voor mijn team' : undefined}>
                    <option>een workshop voor mijn team</option>
                    <option>een les of spel voor mijn klas</option>
                    <option>train-de-trainer</option>
                    <option>iets anders</option>
                  </select>
                </label>
              ) : (
                <p className="flex min-h-11 flex-wrap items-center gap-x-3 rounded-box bg-ig-cream px-4 text-body">
                  <span>Je vraagt: <span className="font-semibold">{from!.title}</span></span>
                  <input type="hidden" name="workshop" value={from!.title} />
                  <button type="button" onClick={() => setAsk(true)} className="ml-auto inline-flex min-h-11 items-center underline underline-offset-2">wijzig</button>
                </p>
              )}
              <label className="block text-body font-semibold">Bericht<textarea required name="bericht" rows={3} placeholder="Bijvoorbeeld: met hoeveel mensen en wanneer ongeveer." className={input} /></label>
              {/* optional: after launch this shows where inquiries come from. the options come from the test:
                  most clients come through people */}
              <label className="block text-body font-semibold">Hoe heb je ons gevonden? <span className="font-normal text-ig-ink/70">(niet verplicht)</span>
                <select name="gevonden" className={input} defaultValue="">
                  <option value="">kies een antwoord</option>
                  <option>iemand raadde het aan</option>
                  <option>via Ariën of iemand van InnerGames</option>
                  <option>via LinkedIn</option>
                  <option>via Google</option>
                  <option>op een evenement of demo</option>
                  <option>anders</option>
                </select>
              </label>
              {/* round 7: some testers wanted a call after the form. the same promise as on Ariën's card. next to
                  the button on a wide screen, above it on a phone.
                  TODO Ariën: check the response time */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-body">Ariën belt of mailt je binnen 2 werkdagen.</p>
                <Btn split type="submit" variant="dark">verstuur</Btn>
              </div>
              </div>
            </form>
            </div>
          )}
        </div>
      </Section>
      <Section id="B" label="werkplek" className="p-0!" note="FULL-WIDTH · werkplek Eindhoven">
        <Photo src={PHOTOS.tafel} alt={ALT[PHOTOS.tafel]} sizes="100vw" className="h-64 w-full @3xl:h-96" />
      </Section>
    </>
  )
}
