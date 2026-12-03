import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Ctx, Footer, HEROES, logEvent, type Cart, type Hero, type PageId } from './wf'
import TestMode from './test'
import Participant, { TaskBar, TaskButtons, testGroup } from './participant'
import { isReplay, startReplay, type ReplayBar } from './replay'
import { applyMeta, fromUrl, metaFor, toUrl } from './seo'
// the motion effects from the lab (plain css + js in src/motion/, the same files that go into Enfold)
import { igNavigate, initCards } from './motion'
import { Contact, Legal, Home, Projects, Trainer, Workshop, Workshops } from './pages'
import { CartDrawer, Checkout, Game, Games, Preview } from './shop'
import { Team } from './team'

// the motion lab only loads when you open it, so the prototype itself stays exactly as it was
const MotionLab = lazy(() => import('./motionlab'))
const CART_KEY = 'ig-cart'

// the hero lab: ?hero=foto (or tafel, split, oud) opens that hero, so Damian can send Ariën a link per
// version. the choice stays for the session (sessionStorage), so it doesn't jump back when you click around.
// without either: tafel. the test (?test=) and the replay always show tafel, whatever was chosen here
const HERO_KEY = 'ig:hero'
const isHero = (v: string | null): v is Hero => (HEROES as readonly string[]).includes(v ?? '')
function firstHero(): Hero {
  const q = new URLSearchParams(location.search).get('hero')
  if (isHero(q)) return q
  try {
    const saved = sessionStorage.getItem(HERO_KEY)
    if (isHero(saved)) return saved
  } catch {
    /* no storage */
  }
  return 'tafel'
}
const isLab = () => location.pathname === '/motion-lab' || location.hash === '#motion-lab'

const PAGES: Record<PageId, () => React.ReactNode> = {
  home: Home,
  workshops: Workshops,
  workshop: Workshop,
  games: Games,
  game: Game,
  preview: Preview,
  projects: Projects,
  trainer: Trainer,
  team: Team,
  contact: Contact,
  legal: Legal,
  checkout: Checkout,
}

export default function App() {
  // the page comes from the url, so a link like /workshops/energiek-team opens that page (and a reload stays)
  const start = fromUrl(location.pathname, location.search)
  const [page, setPage] = useState<PageId>(start.page)
  const [sel, setSel] = useState(start.sel)
  // the cart survives page changes and a reload (localStorage). a new test session empties it
  const [cart, setCart] = useState<Cart>(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '{}')
    } catch {
      return {}
    }
  })
  const [cartOpen, setCartOpen] = useState(false)
  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      /* private window: the cart only lives in memory */
    }
  }, [cart])
  useEffect(() => {
    const reset = () => setCart({})
    window.addEventListener('ig:cart-reset', reset)
    return () => window.removeEventListener('ig:cart-reset', reset)
  }, [])
  const closeCart = useCallback(() => setCartOpen(false), [])
  const [mobile, setMobile] = useState(false)
  const [ann, setAnn] = useState(false)
  const [tasks, setTasks] = useState(false)
  const [footer, setFooter] = useState<'hand' | 'foto'>('hand')
  const [hero, setHero] = useState<Hero>(firstHero)
  useEffect(() => {
    try {
      sessionStorage.setItem(HERO_KEY, hero)
    } catch {
      /* no storage: the choice lasts until a reload */
    }
  }, [hero])
  const [toolsOpen, setToolsOpen] = useState(false)
  // in test mode the ⚙ is gone; G three times shows it again (like T three times for the test leader)
  const [tools, setTools] = useState(false)
  const taps = useRef<number[]>([])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (testGroup() || isReplay() || e.key.toLowerCase() !== 'g' || tag === 'INPUT' || tag === 'TEXTAREA') return
      const now = Date.now()
      taps.current = [...taps.current.filter((t) => now - t < 1200), now]
      if (taps.current.length >= 3) {
        taps.current = []
        setTools((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const bus = useRef<(() => void) | undefined>(undefined)
  const [lab, setLab] = useState(isLab)
  // the remote test (?test=klant or ?test=nieuw): no prototype tools at all. the test itself remembers
  // that it is running (participant.tsx), so the urls stay clean and a reload continues the test
  const [group] = useState(testGroup)
  // the replay of a session (?replay=1, inside public/test/viewer.html): see replay.ts
  const [replay] = useState(isReplay)
  const [bar, setBar] = useState<ReplayBar>(null)
  const goRef = useRef<(p: PageId, id?: string, push?: boolean) => void>(() => {})
  const here = useRef({ page: page as string, sel })
  here.current = { page, sel }
  useEffect(() => {
    if (!replay) return
    return startReplay({
      go: (p, s) => {
        if (!(p in PAGES)) return false
        goRef.current(p as PageId, s, false)
        return true
      },
      page: () => here.current,
      bar: setBar,
    })
  }, [replay])

  const view = useRef<HTMLDivElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    return view.current ? initCards(view.current) : undefined
  }, [page, sel])

  // title, description and Open Graph tags per page (src/seo.ts)
  useEffect(() => {
    if (!lab) applyMeta(metaFor(page, sel), toUrl(page, sel))
  }, [page, sel, lab])

  // the back and forward buttons of the browser
  useEffect(() => {
    const onPop = () => {
      if (isLab()) return
      const r = fromUrl(location.pathname, location.search)
      setPage(r.page)
      setSel(r.sel)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  // the lab's own menu uses #fx-... links, so only ever switch the lab on here, never off
  useEffect(() => {
    const onHash = () => isLab() && setLab(true)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  if (lab)
    return (
      <Suspense fallback={null}>
        <MotionLab />
      </Suspense>
    )

  // every page change goes through the pencil transition (src/motion/transition.js). the page itself
  // changes while the screen is orange. in test mode the short version (460ms, no wave), so it doesn't
  // slow the tasks down. reduced motion: a short fade. the first page load has no transition
  // push: false in the replay, it must not fill the browser history
  const go = (p: PageId, id = '', push = true) => {
    setCartOpen(false)
    const update = () => {
      const url = toUrl(p, id)
      if (push && url !== location.pathname + location.search) history.pushState(null, '', url)
      flushSync(() => {
        setPage(p)
        setSel(id)
      })
    }
    igNavigate(update, { mode: replay ? 'off' : tasks || group ? 'short' : 'full', fadeTarget: view.current ?? undefined })
  }
  goRef.current = go
  const addToCart = (slug: string, n: number) => {
    setCart((c) => ({ ...c, [slug]: Math.min(99, (c[slug] ?? 0) + n) }))
    logEvent('cart:add', `${n}× ${slug}`)
  }
  const setQty = (slug: string, n: number) => {
    const was = cart[slug] ?? 0
    if (n > was) logEvent('cart:add', `${n - was}× ${slug}`)
    if (n < was) logEvent('cart:remove', `${was - n}× ${slug}`)
    setCart((c) => {
      const next = { ...c }
      if (n <= 0) delete next[slug]
      else next[slug] = Math.min(99, n)
      return next
    })
  }
  const Page = PAGES[page]
  const pill = (on: boolean) =>
    `rounded-full px-3 py-1.5 text-[13px] ${on ? 'bg-ig-yellow text-ig-ink' : 'text-white hover:bg-white/15'}`

  return (
    <Ctx.Provider value={{ ann, footer, hero: group || replay ? 'tafel' : hero, sel, cart, go, addToCart, setQty, openCart: () => setCartOpen(true) }}>
      {/* data-site: the participant mode hides the whole site for the old homepage screenshot (B3) */}
      <div data-site className={mobile ? 'flex justify-center bg-neutral-800 py-6' : ''}>
        <div ref={view} className="@container w-full overflow-x-clip bg-white text-ig-ink" style={mobile ? { width: 390 } : undefined} onClickCapture={() => bus.current?.()}>
          {/* the page lies on top of the footer: when you reach the end, it slides up with a rounded
              bottom and the footer appears underneath (src/motion/footer.css) */}
          <div className="ig-reveal-cover bg-white">
            <Page key={page + sel} />
          </div>
          <Footer />
        </div>
      </div>
      <CartDrawer open={cartOpen} onClose={closeCart} />
      {tasks && !group && <TestMode pageKey={sel ? `${page}/${sel}` : page} go={go} bus={bus} />}
      {group && <Participant group={group} pageKey={sel ? `${page}/${sel}` : page} go={go} />}
      {/* in the test no prototype markers: the stop squares of the speelpad go (the line and pawn stay) */}
      {group && <style>{'.ig-speelpad__stop{display:none}'}</style>}
      {replay && bar && <TaskBar title={bar.title} text={bar.text} phone={innerWidth < 640} folded={false} onFold={() => {}} buttons={<TaskButtons phone={innerWidth < 640} />} />}
      {/* the prototype options: a small ⚙ bottom left, opened on click. completely hidden in test mode,
          so it can't cover anything; the test leader brings it back by pressing G three times */}
      {!group && !replay && !(tasks && !tools) && (
        <div className="fixed bottom-4 left-4 z-[70] flex items-end gap-2">
          <button
            type="button"
            onClick={() => setToolsOpen(!toolsOpen)}
            aria-expanded={toolsOpen}
            aria-label="Prototype-opties"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-ig-ink text-lg text-ig-cream shadow-lg"
          >
            ⚙
          </button>
          {toolsOpen && (
            <div className="flex max-w-[calc(100vw-5rem)] flex-wrap items-center gap-1 rounded-[var(--r-box)] bg-ig-ink p-1 shadow-xl" role="group" aria-label="Prototype-opties">
              <button className={pill(!mobile)} onClick={() => setMobile(false)}>desktop</button>
              <button className={pill(mobile)} onClick={() => setMobile(true)}>mobiel 390</button>
              <button className={pill(ann)} onClick={() => setAnn(!ann)}>labels {ann ? 'aan' : 'uit'}</button>
              <button className={pill(tasks)} onClick={() => { setTasks(!tasks); setTools(false); setToolsOpen(false) }} aria-pressed={tasks}>taken</button>
              {/* footer option A or B, so Ariën can choose on the real pages */}
              <button className={pill(false)} onClick={() => setFooter(footer === 'hand' ? 'foto' : 'hand')}>footer: {footer}</button>
              {/* the hero lab: four heroes, to show Ariën all of them. ?hero=foto opens one directly */}
              <span className="px-2 text-[13px] text-white/70">hero:</span>
              {HEROES.map((h) => (
                <button key={h} className={pill(hero === h)} aria-pressed={hero === h} onClick={() => setHero(h)}>{h}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </Ctx.Provider>
  )
}
