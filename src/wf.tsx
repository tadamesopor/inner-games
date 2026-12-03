import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react'
import { PencilMark, SplitBtn } from './motionui'
import { initFooterReveal, initHeroWaves, initLogos, initNav } from './motion'
import { CLIENTS, GAMES, PARTNERS, WORKSHOPS, type Aud } from './data'
import { toUrl } from './seo'

export type PageId =
  | 'home'
  | 'workshops'
  | 'workshop'
  | 'games'
  | 'game'
  | 'preview'
  | 'projects'
  | 'trainer'
  | 'team'
  | 'contact'
  | 'legal'
  | 'checkout'

type CtxT = {
  ann: boolean
  /** footer option A (the hand, on ink) or B (the team photo, on orange), switchable in the prototype bar */
  footer: 'hand' | 'foto'
  /** homepage hero, switchable in the ⚙ bar and with ?hero= (see HEROES) */
  hero: Hero
  sel: string
  /** the cart like WooCommerce: product slug -> quantity */
  cart: Cart
  go: (p: PageId, id?: string) => void
  addToCart: (slug: string, n: number) => void
  /** set the quantity; 0 removes the product */
  setQty: (slug: string, n: number) => void
  openCart: () => void
}

// the hero lab: three heroes to switch between, so Damian and Ariën can pick one on the real site.
// tafel: the orange table hero of round 7 (the test uses this one), foto: one big photo behind the text,
// split: two halves, team and klas. oud: the round 3 hero, text left and the photo in its own box
export const HEROES = ['tafel', 'foto', 'split', 'oud'] as const
export type Hero = (typeof HEROES)[number]

export type Cart = Record<string, number>
export const cartCount = (c: Cart) => Object.values(c).reduce((t, n) => t + n, 0)

/** an event for the test tool (cart:add, cart:remove ...), logged with a timestamp during a task */
export function logEvent(type: string, detail = '') {
  window.dispatchEvent(new CustomEvent('ig:event', { detail: { type, detail } }))
}

export const Ctx = createContext<CtxT>({ ann: false, footer: 'hand', hero: 'tafel', sel: '', cart: {}, go: () => {}, addToCart: () => {}, setQty: () => {}, openCart: () => {} })

// every card is .ig-card (src/motion/cards.css): white, a line and an offset shadow in a darker tint of the
// section it sits on. a card that's a link gets the hand on hover; .ig-card--still for cards that aren't

export function Section({
  id,
  label,
  note,
  className = '',
  stop = false,
  innerClassName = '',
  innerRef,
  children,
}: {
  id?: string
  label?: string
  note?: string
  className?: string
  /** a stop on the speelpad: the path makes a square next to this block and the pawn waits there */
  stop?: boolean
  /** classes and ref for the 1280px content box, for effects that hang on it (like .ig-boxscene) */
  innerClassName?: string
  innerRef?: Ref<HTMLDivElement>
  children: ReactNode
}) {
  const { ann } = useContext(Ctx)
  return (
    <section
      className={`relative px-(--side-pad) py-(--section-pad) ${className} ${ann ? 'outline-dashed outline-1 -outline-offset-1 outline-black/60' : ''}`}
    >
      {ann && label && (
        <div className="absolute left-0 top-0 z-30 flex max-w-full items-start">
          <span className="bg-black px-2 py-1 text-meta text-white">
            {id} · {label}
          </span>
          {note && <span className="hidden bg-yellow-200 px-2 py-1 text-meta text-black @3xl:block">{note}</span>}
        </div>
      )}
      {/* content stops at 1280px, so cards and text don't stretch on a wide screen. not positioned on purpose:
          absolute backgrounds (the hero photo) still fill the whole section */}
      <div ref={innerRef} className={`mx-auto w-full max-w-[1280px] ${innerClassName}`} data-speelpad-stop={stop || undefined}>
        {children}
      </div>
    </section>
  )
}

/** something we don't have yet. visibly temporary (dashed frame and a label), so nobody in a test reads it
    as real. the text says what goes here; the real content comes from Ariën (see docs/OPEN_QUESTIONS.md) */
// off for the user test: no "nog aan te leveren" boxes anywhere. true brings them all back
export const SHOW_PLACEHOLDERS = false

export function Todo({ children, className = '' }: { children: ReactNode; className?: string }) {
  if (!SHOW_PLACEHOLDERS) return null
  return (
    <div className={`rounded-box border-[1.5px] border-dashed border-current/35 p-5 ${className}`}>
      <p className="mb-2 inline-block rounded-tag bg-ig-yellow px-2.5 py-1 text-meta font-semibold leading-none text-ig-ink">nog aan te leveren</p>
      <div className="text-body leading-relaxed opacity-80">{children}</div>
    </div>
  )
}

export const LEGAL: Record<string, string> = {
  voorwaarden: 'algemene voorwaarden',
  privacy: 'privacybeleid',
  cookies: 'cookiebeleid',
  verzending: 'verzending en retour',
}

/** starts a plain js effect from src/motion/ on an element, and stops it when the page goes */
export function useMotion<T extends Element>(init: (el: T) => () => void) {
  const ref = useRef<T>(null)
  useEffect(() => (ref.current ? init(ref.current) : undefined), [init])
  return ref
}

// src is a base path from data.ts (no extension). the browser picks the 800 or 1600 version itself,
// same as WordPress does with srcset. contain = product photos that must not be cropped
export function Photo({
  src,
  alt,
  className = '',
  sizes = '(min-width: 1024px) 50vw, 100vw',
  eager = false,
  contain = false,
}: {
  src: string
  alt: string
  className?: string
  sizes?: string
  eager?: boolean
  contain?: boolean
}) {
  return (
    <img
      src={`${src}-1600.webp`}
      srcSet={`${src}-400.webp 400w, ${src}-800.webp 800w, ${src}-1600.webp 1600w`}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      className={`bg-ig-cream ${contain ? 'object-contain' : 'object-cover'} ${className}`}
    />
  )
}

export function Img({ label, className = 'aspect-[4/3]' }: { label: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden border border-dashed border-ig-ink/40 bg-ig-cream ${className}`}>
      <span className="absolute left-1/2 top-1/2 w-[85%] -translate-x-1/2 -translate-y-1/2 bg-white/90 px-2 py-1 text-center text-meta leading-tight">
        {label}
      </span>
    </div>
  )
}

export function Link({
  to,
  id,
  className = '',
  children,
  onClick,
  ...rest
}: {
  to: PageId
  id?: string
  className?: string
  children: ReactNode
  onClick?: () => void
  'aria-current'?: 'page'
  'aria-label'?: string
}) {
  const { go } = useContext(Ctx)
  return (
    <a
      href="#"
      className={className}
      onClick={(e) => {
        e.preventDefault()
        onClick?.()
        go(to, id)
      }}
      {...rest}
    >
      {children}
    </a>
  )
}

type Variant = 'primary' | 'dark' | 'light' | 'ghost' | 'ghostLight'
// two kinds of buttons only. main actions: the split button (Btn split, the variant picks its colour).
// everything else: one secondary style, solid white with ink text and a soft shadow, light yellow on hover.
// (the see-through outline looked unfinished.) on the orange: solid dark orange with white text
export const OUTLINE = 'ig-btn-2 border-ig-ink/10 bg-white text-ig-ink shadow-[0_2px_10px_rgb(42_24_16/0.08)] hover:border-ig-yellow-light hover:bg-ig-yellow-light'
const VARIANT: Record<Variant, string> = {
  primary: OUTLINE,
  dark: OUTLINE,
  light: OUTLINE,
  ghost: OUTLINE,
  ghostLight: 'border-transparent bg-ig-orange-text text-white hover:bg-ig-ink',
}
/** the secondary button look, for links (like the WhatsApp link) */
export const btnLink = `inline-flex items-center justify-center gap-2 rounded-box border-[1.5px] px-5 py-3 text-body font-semibold lowercase transition-colors duration-150 ${OUTLINE}`

export function Btn({
  children,
  variant = 'primary',
  onClick,
  className = '',
  type = 'button',
  disabled,
  split = false,
}: {
  children: ReactNode
  variant?: Variant
  onClick?: () => void
  className?: string
  type?: 'button' | 'submit'
  disabled?: boolean
  /** main actions only: the split button with the drawn arrow (src/motion/buttons.css) */
  split?: boolean
}) {
  if (split)
    return (
      <SplitBtn tone={variant === 'dark' ? 'ink' : variant === 'light' ? 'cream' : 'orange'} type={type} disabled={disabled} onClick={onClick} className={className}>
        {children}
      </SplitBtn>
    )
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-box border-[1.5px] px-5 py-3 text-body font-semibold lowercase transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ig-ink disabled:opacity-50 @3xl:w-auto ${VARIANT[variant]} ${className}`}
    >
      {children}
    </button>
  )
}

export function H1({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <h1 className={`text-h1 font-bold lowercase tracking-tight ${className}`}>{children}</h1>
}

export function H2({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <h2 className={`text-h2 font-bold lowercase tracking-tight ${className}`}>{children}</h2>
}

/** the title of a card that is a link: a real <a href> with the clean url, and its ::after stretched over the
    whole card (the body is position: relative), so a click anywhere on the card is a click on a link, and
    Tab + Enter work. buttons inside the card sit on top with relative z-10. WP: the card's title link */
export function CardLink({ page, id, children }: { page: PageId; id: string; children: ReactNode }) {
  const { go } = useContext(Ctx)
  return (
    <a
      href={toUrl(page, id)}
      onClick={(e) => {
        // ctrl / cmd click: a new tab, like any link
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        go(page, id)
      }}
      className="after:absolute after:inset-0 after:rounded-box after:content-[''] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-ig-ink"
    >
      {children}
    </a>
  )
}

export function Tag({ children, tone = 'yellow' }: { children: ReactNode; tone?: 'yellow' | 'white' | 'orange' | 'cream' }) {
  const t = {
    yellow: 'bg-ig-yellow',
    white: 'bg-white',
    orange: 'bg-ig-orange',
    cream: 'bg-ig-cream',
  }[tone]
  return <span className={`ig-tag inline-block rounded-tag px-3 py-1 text-meta font-medium lowercase leading-none text-ig-ink ${t}`}>{children}</span>
}

/** a filter button above a list (doelgroep, rol): the same everywhere */
export const chip = (on: boolean) => `min-h-11 rounded-tag px-4 py-1.5 text-body transition-colors ${on ? 'bg-ig-ink text-white' : 'bg-ig-cream hover:bg-ig-yellow-light'}`

export function AudIcon({ aud, className = '' }: { aud: Aud; className?: string }) {
  const paths: Record<Aud, string> = {
    onderwijs: 'M3 5h6a3 3 0 013 3v12a2 2 0 00-2-2H3zM21 5h-6a3 3 0 00-3 3v12a2 2 0 012-2h7z',
    organisaties: 'M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18',
    trainers: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
  }
  const bg: Record<Aud, string> = {
    onderwijs: 'bg-ig-yellow text-ig-ink',
    organisaties: 'bg-ig-orange text-white',
    trainers: 'bg-ig-ink text-ig-yellow',
  }
  return (
    <span className={`flex h-14 w-14 items-center justify-center rounded-box ${bg[aud]} ${className}`}>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={paths[aud]} />
      </svg>
    </span>
  )
}

type Tone = 'white' | 'cream' | 'orange'
const TONE: Record<Tone, string> = {
  white: 'bg-white text-ig-ink',
  cream: 'bg-ig-cream text-ig-ink',
  orange: 'bg-ig-orange text-white',
}

export function PageHero({
  id,
  label,
  kicker,
  title,
  sub,
  photo,
  alt,
  tone = 'cream',
  titleClass = '',
}: {
  id: string
  label: string
  kicker: string
  title: string
  /** extra classes for the title, for example to keep a hyphenated word on one line */
  titleClass?: string
  sub: string
  photo: string
  alt: string
  tone?: Tone
}) {
  return (
    <Section id={id} label={label} className={`ig-section--rounded ${TONE[tone]}`}>
      <div className="grid items-center gap-8 @3xl:grid-cols-[1.2fr_1fr] @3xl:gap-14">
        <div>
          {kicker !== title && <p className="mb-4 text-meta font-medium">{kicker}</p>}
          <H1 className={titleClass}>{title}</H1>
          <p className="mt-6 max-w-xl text-lead leading-snug @3xl:text-lead">{sub}</p>
        </div>
        <Photo src={photo} alt={alt} className="h-60 w-full rounded-box @3xl:h-[clamp(300px,58vh,400px)]" />
      </div>
    </Section>
  )
}

export function ClientStrip() {
  // the logos fade in one after the other the first time this is in view (src/motion/logos.js)
  const logos = useMotion<HTMLDivElement>(initLogos)
  // the hero's soft shapes (src/motion/hero.js), here standing still: nothing in this section moves while scrolling
  const waves = useMotion<SVGSVGElement>(initHeroWaves)
  return (
    // one trust section in the hero's colours: the clients, and under them the partners. rounded like the hero,
    // all four corners, so it lies on the cream as one block. the "warm" palette of the shapes keeps the yellow
    // in the bottom corner, away from the logos: white on yellow would be too faint
    <Section id="LOGO" label="logo’s opdrachtgevers en partners" className="ig-section--rounded overflow-clip rounded-t-[var(--r-section)] bg-ig-orange py-16! @3xl:py-20!" innerRef={logos} innerClassName="ig-logos ig-logos--light" note="vertrouwen">
      {/* the content box is not positioned, so the shapes fill the whole section; the blocks below are
          relative, so they lie above the shapes (like .ig-hero__body) */}
      <svg ref={waves} className="ig-hero__waves" viewBox="0 0 1600 800" preserveAspectRatio="xMidYMid slice" data-waves="warm" data-still aria-hidden />
      <div className="relative mb-10 text-center @3xl:mb-12">
        <H2 className="text-white">zij speelden al met ons</H2>
        <p className="mt-3 text-lead leading-snug text-ig-cream">Scholen, gemeenten en bedrijven uit de regio en daarbuiten.</p>
      </div>
      {/* every logo in one calm white at the same height. hover or keyboard focus: fully white (src/motion/logos.css) */}
      <ul className="relative mx-auto grid max-w-6xl grid-cols-4 items-center justify-items-center gap-x-4 gap-y-6 @3xl:grid-cols-8 @3xl:gap-y-10" aria-label="opdrachtgevers">
        {CLIENTS.map((c) => (
          <li key={c.file} className="ig-logo" tabIndex={0}>
            <img
              src={`/assets/img/clients/${c.file}.png`}
              width={c.size[0]}
              height={c.size[1]}
              alt={c.name}
              loading="lazy"
              style={{ '--h': c.h } as CSSProperties}
              className="ig-logo__img h-[calc(var(--h)*0.48px)] w-auto @3xl:h-[calc(var(--h)*0.75px)]"
            />
          </li>
        ))}
      </ul>
      {/* the partners in the same section, a step smaller. the ones without a logo on innergames.nl show
          their name as a label, in the same white and about as tall as a logo */}
      <p className="relative mb-6 mt-12 text-center text-meta font-medium text-ig-cream @3xl:mt-14">we werken samen met</p>
      <ul className="relative mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-8 gap-y-6 @3xl:gap-x-12" aria-label="partners">
        {PARTNERS.map((p) => (
          <li key={p.name} className="ig-logo min-h-8" tabIndex={0}>
            {p.file ? (
              <img
                src={`/assets/img/partners/${p.file}.png`}
                width={p.size?.[0]}
                height={p.size?.[1]}
                alt={p.name}
                loading="lazy"
                style={{ '--h': p.h } as CSSProperties}
                className="ig-logo__img h-[calc(var(--h)*0.72px)] w-auto @3xl:h-[calc(var(--h)*1px)]"
              />
            ) : (
              <span className="ig-logo__name">{p.name}</span>
            )}
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function ContactCta({ id = 'CTA' }: { id?: string }) {
  const { go } = useContext(Ctx)
  return (
    <Section id={id} label="contact-cta" className="bg-white" note="gewone knop, geen handjes-afbeelding">
      <div className="flex flex-col items-start justify-between gap-8 rounded-box bg-ig-orange p-7 text-ig-ink @3xl:flex-row @3xl:items-center @3xl:p-14">
        <div>
          <H2 className="max-w-2xl">benieuwd wat spelen voor jou doet?</H2>
          <p className="mt-4 max-w-lg text-lead">Vertel ons over je team, klas of cliënten. We denken graag mee.</p>
        </div>
        <Btn split variant="dark" className="shrink-0" onClick={() => go('contact')}>
          boek een workshop
        </Btn>
      </div>
    </Section>
  )
}

// six separate items with short labels, the same names in the menu and the footer. home is the logo
const NAV: { label: string; to: PageId }[] = [
  { label: 'workshops', to: 'workshops' },
  { label: 'spellen', to: 'games' },
  { label: 'projecten', to: 'projects' },
  { label: 'train-de-trainer', to: 'trainer' },
  { label: 'ons team', to: 'team' },
  { label: 'contact', to: 'contact' },
]

const GROUP: Record<PageId, PageId> = {
  home: 'home',
  workshops: 'workshops',
  workshop: 'workshops',
  games: 'games',
  game: 'games',
  preview: 'games',
  projects: 'projects',
  trainer: 'trainer',
  team: 'team',
  contact: 'contact',
  legal: 'legal',
  checkout: 'games',
}

const iconBtn = 'flex h-11 items-center justify-center gap-2 rounded-box bg-ig-cream px-3 text-meta font-semibold transition-colors hover:bg-ig-yellow'

/** Zoekt op titels van workshops en spellen. */
export function Search({ placeholder, autoFocus, onDark }: { placeholder: string; autoFocus?: boolean; onDark?: boolean }) {
  const { go } = useContext(Ctx)
  const [q, setQ] = useState('')
  const term = q.trim().toLowerCase()
  const hits = term
    ? [
        ...WORKSHOPS.filter((w) => w.title.toLowerCase().includes(term)).map((w) => ({ key: 'w' + w.slug, kind: 'workshop', title: w.title, to: () => go('workshop', w.slug) })),
        ...GAMES.filter((g) => g.title.toLowerCase().includes(term)).map((g) => ({ key: 'g' + g.slug, kind: 'spel', title: g.title, to: () => go('game', g.slug) })),
      ]
    : []
  return (
    <form onSubmit={(e) => { e.preventDefault(); hits[0]?.to() }} role="search" className="relative">
      <div className="flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} autoFocus={autoFocus} aria-label="Zoeken" placeholder={placeholder} className="h-11 min-w-0 flex-1 rounded-box border border-ig-ink/25 bg-white px-4 text-body outline-none focus-visible:border-ig-orange focus-visible:ring-2 focus-visible:ring-ig-orange" />
        <Btn type="submit" variant={onDark ? 'ghostLight' : 'ghost'} className="w-auto! py-2!">zoek</Btn>
      </div>
      {term && (
        <ul className="mt-2 overflow-hidden rounded-box bg-white text-meta text-ig-ink shadow-soft" aria-label="Zoekresultaten">
          {hits.length === 0 && <li className="px-4 py-3 text-ig-ink/70">Niets gevonden voor “{q.trim()}”.</li>}
          {hits.map((h) => (
            <li key={h.key} className="border-b border-ig-ink/10 last:border-0">
              <button type="button" onClick={h.to} className="flex w-full items-baseline justify-between gap-3 px-4 py-2.5 text-left hover:bg-ig-yellow">
                <span className="font-semibold">{h.title}</span>
                <span className="shrink-0 text-meta text-ig-ink/70">{h.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  )
}

// the header: one bar on the content grid (src/motion/header.css). the logo is the home link, six quiet
// items in the middle, search, cart and the one orange button on the right. tone = the colour of the first
// section, so the strip behind the bar matches it ('hero': the homepage hero slides up under the menu).
// after 120px it becomes a compact floating bar; narrower than 1024px the items move into a full screen
// menu (src/motion/menu.js)
export function Header({ active, tone = 'white' }: { active: PageId; tone?: 'white' | 'cream' | 'yellow' | 'orange' | 'hero' | 'clear' }) {
  const { go, cart, ann, openCart } = useContext(Ctx)
  const [searchOpen, setSearchOpen] = useState(false)
  const nav = useMotion<HTMLElement>(initNav)
  const count = cartCount(cart)
  // the count only bumps when something is added, not when a new page mounts the header
  const prev = useRef(count)
  const [bump, setBump] = useState(0)
  useEffect(() => {
    if (count > prev.current) setBump((b) => b + 1)
    prev.current = count
  }, [count])
  const current = (to: PageId) => (GROUP[active] === to ? ('page' as const) : undefined)
  // the search panel closes again with Escape, a click outside the menu, or when you scroll on
  useEffect(() => {
    if (!searchOpen) return
    const close = () => setSearchOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    const onDown = (e: PointerEvent) => !nav.current?.contains(e.target as Node) && close()
    const y = window.scrollY
    const onScroll = () => Math.abs(window.scrollY - y) > 80 && close()
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
      window.removeEventListener('scroll', onScroll)
    }
  }, [searchOpen, nav])
  return (
    <header ref={nav} className={`ig-nav ig-nav--${tone}`}>
      {ann && <span className="pointer-events-auto absolute left-0 top-0 z-50 bg-black px-2 py-1 text-meta text-white">NAV · header + navigatie</span>}
      <div className="ig-nav__inner">
        <div className="ig-nav__bar">
          <Link to="home" className="ig-nav__logo" aria-label="InnerGames home">
            <img src="/assets/logo-clear-240.png" alt="" width={240} height={117} />
            <img src="/assets/logo-cream-240.png" alt="" width={240} height={115} className="ig-nav__logo--cream" />
          </Link>
          <nav className="ig-nav__menu" aria-label="Hoofdmenu">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="ig-nav__item" aria-current={current(n.to)}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ig-nav__tools">
            <button type="button" onClick={() => setSearchOpen(!searchOpen)} aria-expanded={searchOpen} aria-label="Zoeken" className="ig-nav__icon ig-nav__search">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                <circle cx="11" cy="11" r="6.5" />
                <path d="M16 16l4.5 4.5" />
              </svg>
            </button>
            <button type="button" onClick={() => { openCart(); setSearchOpen(false) }} aria-label={`Winkelmand, ${count} product${count === 1 ? '' : 'en'}`} className="ig-nav__icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
                <path d="M3 4h3l2.5 11h10L21 7H7" />
                <circle cx="10" cy="20" r="1.5" />
                <circle cx="18" cy="20" r="1.5" />
              </svg>
              <span key={bump} className={`ig-nav__count ${count ? 'is-full' : ''} ${bump ? 'is-bumping' : ''}`}>{count}</span>
            </button>
            <SplitBtn onClick={() => go('workshops')}>boek een workshop</SplitBtn>
            <button type="button" className="ig-nav__icon ig-nav__toggle" data-nav-open aria-expanded="false" aria-controls="ig-nav-sheet">
              menu
            </button>
          </div>
        </div>
        {searchOpen && (
          <div className="pointer-events-auto mt-2 rounded-box bg-ig-cream p-3 shadow-soft">
            <Search autoFocus placeholder="zoek in spellen en workshops" />
          </div>
        )}
      </div>

      {/* the full screen menu for phones and small screens */}
      <div id="ig-nav-sheet" className="ig-nav__sheet" role="dialog" aria-label="Menu">
        <div className="ig-nav__sheet-top">
          <Link to="home" aria-label="InnerGames home">
            <img src="/assets/logo-clear-240.png" alt="" width={240} height={117} />
          </Link>
          <button type="button" className="ig-nav__icon" data-nav-close>
            sluit
          </button>
        </div>
        <div className="mb-4">
          <Search placeholder="zoek in spellen en workshops" />
        </div>
        {NAV.map((n) => (
          <Link key={n.to} to={n.to} className="ig-nav__sheet-item" aria-current={current(n.to)}>
            {n.label}
          </Link>
        ))}
        <div className="ig-nav__sheet-cta">
          <SplitBtn onClick={() => go('workshops')}>boek een workshop</SplitBtn>
        </div>
      </div>
    </header>
  )
}

// the footer slides out from under the last section (src/motion/footer.css). at the bottom edge
// something of InnerGames as a company rises up: A the big hand that waves once, or B the team photo
export function Footer() {
  const { ann, footer } = useContext(Ctx)
  const ref = useMotion<HTMLElement>(initFooterReveal)
  const foto = footer === 'foto'
  const link = 'block py-0.5 hover:underline'
  return (
    <footer ref={ref} className={`ig-footer ${foto ? 'ig-footer--orange' : 'ig-footer--ink'}`}>
      {ann && (
        <div className="absolute left-0 top-0 z-30 flex">
          <span className="bg-black px-2 py-1 text-meta text-white">FOOT · footer</span>
          <span className="hidden bg-yellow-200 px-2 py-1 text-meta text-black @3xl:block">zelfde op elke pagina · {foto ? 'optie B: teamfoto' : 'optie A: hand'}</span>
        </div>
      )}
      <div className="relative mx-auto max-w-[calc(1280px+8rem)] px-5 pb-4 pt-14 @3xl:px-16 @3xl:pb-36">
        <div className="relative z-[1] grid grid-cols-1 gap-10 @3xl:grid-cols-4">
          <div className="space-y-1 text-body">
            <p className="font-semibold">bezoekadres</p>
            <p>InnerGames</p>
            <p>Kronehoefstraat 87</p>
            <p>5612 HL Eindhoven</p>
            <p className="pt-3 font-semibold">postadres</p>
            <p>Westrik 3</p>
            <p>5629 CE Eindhoven</p>
          </div>
          <div className="space-y-1 text-body">
            <p className="font-semibold">bel, app of mail ons</p>
            <p>Telefoon: +31 (0)6 – 215 27 855</p>
            <p>WhatsApp: +31 (0)6 – 215 27 855</p>
            <p>
              E-mail:{' '}
              <a className="inline-block" href="mailto:info@innergames.nl">
                info@innergames.nl
                <PencilMark name="underline" className="ig-draw ig-footer__mark" />
              </a>
            </p>
          </div>
          <div className="text-body">
            <p className="font-semibold">navigatie</p>
            <Link to="workshops" className={link}>workshops</Link>
            <Link to="games" className={link}>spellen</Link>
            <Link to="projects" className={link}>projecten</Link>
            <Link to="trainer" className={link}>train-de-trainer</Link>
            <Link to="team" className={link}>ons team</Link>
            <Link to="contact" className={link}>contact</Link>
          </div>
          <div className="space-y-5 text-body">
            <div>
              {/* TODO Ariën: which other channels (Instagram, YouTube ...)? only LinkedIn is known */}
              <p className="font-semibold">volg ons</p>
              <a className="mt-1 inline-flex items-center gap-2 py-0.5 hover:underline" href="https://www.linkedin.com/company/innergames" target="_blank" rel="noreferrer">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.7V21h-4z" />
                </svg>
                LinkedIn
              </a>
            </div>
            <div>
              <p className="font-semibold">goed om te weten</p>
              {Object.entries(LEGAL).map(([slug, label]) => (
                <Link key={slug} to="legal" id={slug} className={link}>{label}</Link>
              ))}
            </div>
          </div>
        </div>
        {foto ? (
          <figure className="ig-footer-photo ig-footer-photo--right">
            <img src="/assets/team-group.png" alt="Ariën, Sanne en Aron van InnerGames staan lachend naast elkaar" width={986} height={1479} loading="lazy" />
          </figure>
        ) : (
          <span className="ig-footer-hand ig-footer-hand--right" aria-hidden />
        )}
      </div>
      <div className={`relative border-t px-5 py-3 text-meta @3xl:px-16 ${foto ? 'border-ig-ink/15' : 'border-ig-cream/15 text-ig-cream/70'}`}>
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-6 gap-y-2">
          <span>© 2026 InnerGames{ann ? ' · Enfold WordPress Theme' : ''}</span>
          {/* TODO Ariën: KvK-nummer and btw-nummer */}
          {SHOW_PLACEHOLDERS && <span className="rounded-tag border border-dashed border-current/40 px-2.5 py-1">KvK-nummer en btw-nummer: nog aan te leveren</span>}
        </div>
      </div>
    </footer>
  )
}
