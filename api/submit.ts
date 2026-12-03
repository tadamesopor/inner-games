// POST /api/submit: one session of the remote test (src/participant.tsx) as an email to Damian.
// a Vercel serverless function. the Resend key only lives here, on the server, never in the site.
// self-contained on purpose (no imports from src), so Vercel builds it on its own.
// env vars (set in Vercel): RESEND_API_KEY, MAIL_TO, MAIL_FROM (default onboarding@resend.dev).
// with onboarding@resend.dev Resend only delivers to the address of the Resend account, so MAIL_TO is that one.
// MAIL_DRY=1 builds the email but doesn't send it (for testing on your own laptop).
// GET /api/submit?ping=1 says whether the env vars are set (never their values).
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { Resend } from 'resend'

type Answer = { id: string; q: string; a: string }
type TaskStat = {
  id: string
  title: string
  text: string
  seconds: number | null
  result: string
  stuck: boolean
  pages: string[]
  clicks: number
  previewOpened?: boolean
  previewSeconds?: number
  hoverTop?: { label: string; seconds: number }[]
  rageClicks?: string[]
  deadClicks?: string[]
  taps?: number
  mouseScreens?: number
}
type Status = 'compleet' | 'onvolledig' | 'test'
// what a participant filled in themselves on "Bijna klaar". only in the mail body, never in the attachments
type Contact = { naam?: string; organisatie?: string; email?: string; mailVraag?: boolean; opDeHoogte?: boolean; citaat?: boolean; cadeau?: boolean; nieuwsbrief?: boolean }
type Body = {
  group: 'klant' | 'nieuw'
  website?: string
  status: Status
  contact?: Contact
  session: {
    id: string
    group: string
    profile: string
    status: string
    site?: string // the site version (SITE_VERSION in src/participant.tsx). missing: test 1
    started: string
    ended: string | null
    minutes: number
    step: number
    b3Order?: 'old_first' | 'new_first'
    b3Old?: 'desktop' | 'mobile' | 'none' | null
    back?: number
    device: { type: string; viewport: string; browser: string }
    answers: Answer[]
    tasks: TaskStat[]
    events: unknown[]
    mouse?: Record<string, unknown[]>
  }
}

const MAX_BYTES = 1024 * 1024
const clean = (s: unknown, n = 40) => String(s ?? '').replace(/[^\w\- ]/g, '').slice(0, n)
// a typed value for the mail: one line, not too long
const oneLine = (s: unknown, n = 200) => String(s ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, n)

/** checks the body. returns the reason it's wrong, or null when it's fine */
export function check(raw: unknown, length: number): string | null {
  if (length > MAX_BYTES) return 'te groot'
  const b = raw as Partial<Body> | null
  if (!b || typeof b !== 'object') return 'geen json'
  if (b.website) return 'honeypot'
  if (b.group !== 'klant' && b.group !== 'nieuw') return 'groep'
  if (b.status !== 'compleet' && b.status !== 'onvolledig' && b.status !== 'test') return 'status'
  const s = b.session
  if (!s || typeof s !== 'object' || !/^P-[A-Z2-9]{4}$/.test(String(s.id)) || !Array.isArray(s.answers) || !Array.isArray(s.tasks) || !Array.isArray(s.events)) return 'sessie'
  return null
}

// an iso time as Dutch time for the mail: "maandag 16 november 2026, 00:50". the json and csv keep the iso
const DUTCH = new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
export function dutchTime(iso: string | null | undefined) {
  const d = iso ? new Date(iso) : null
  if (!d || isNaN(+d)) return iso ?? ''
  const p = Object.fromEntries(DUTCH.formatToParts(d).map((x) => [x.type, x.value]))
  return `${p.weekday} ${p.day} ${p.month} ${p.year}, ${p.hour}:${p.minute}`
}

const csvCell =(v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`

/** the email: subject, a readable summary in Dutch, the session as json and the answers as csv */
export function buildMail(b: Body) {
  const s = b.session
  const id = clean(s.id, 6)
  const profile = clean(s.profile, 20)
  // sessions from test 1 have no version (it came with round 7)
  const site = clean(s.site, 20) || 'test-1'
  // the contact block, at the very top. only what was filled in, no block when nothing was
  const c: Contact = b.contact && typeof b.contact === 'object' ? b.contact : {}
  const yes = (v: unknown) => v === true
  const contact = [
    ...(oneLine(c.naam) ? [`Naam: ${oneLine(c.naam)}`] : []),
    ...(oneLine(c.organisatie) ? [`Organisatie: ${oneLine(c.organisatie)}`] : []),
    ...(oneLine(c.email) ? [`E-mail: ${oneLine(c.email)}`] : []),
    ...(yes(c.mailVraag) ? ['Mag mailen voor een vervolgvraag: ja'] : []),
    ...(yes(c.opDeHoogte) ? ['Op de hoogte houden: ja'] : []),
    ...(yes(c.citaat) ? ['Citaat mag gevraagd worden: ja'] : []),
    ...(yes(c.cadeau) ? ['Cadeau: ja'] : []),
    ...(yes(c.nieuwsbrief) ? ['Nieuws over spellen en workshops: ja'] : []),
  ]
  const named = !!(oneLine(c.naam) || oneLine(c.email))
  const subject = b.status === 'test' ? 'IG test DEMO' : `IG test ${b.group} ${id} ${profile} ${b.status}${named ? ' met naam' : ''} ${site}`
  const line = (k: string, v: unknown) => `${k}: ${v === '' || v == null ? '-' : v}`
  const list = (l: string[] = []) => (l.length ? `${l.length} (${l.join(', ')})` : '0')
  // B3 (nieuw): the first impression of the old and the new homepage as one block, above the other answers
  const ans = (id: string) => s.answers.find((a) => a.id === id)?.a ?? ''
  const isB3 = (id: string) => id.startsWith('B3_')
  const noOld = s.b3Old === 'none'
  const SITE: Record<string, string> = { old: 'oude site', new: 'nieuwe site', equal: 'even duidelijk' }
  const first = s.answers.some((a) => isB3(a.id))
    ? [
        `EERSTE INDRUK (${noOld ? 'alleen de nieuwe site, de afbeelding van de oude ontbrak' : `volgorde: ${s.b3Order === 'old_first' ? 'oud' : 'nieuw'} eerst`})`,
        ...(noOld ? [] : [line('Oude site', ans('B3_old'))]),
        line('Nieuwe site', ans('B3_new')),
        ...(noOld ? [] : [line('Duidelijker', SITE[ans('B3_compare')] ?? ans('B3_compare')), line('Waarom', ans('B3_why'))]),
        line('Voor wie', ans('B3_who')),
        '',
      ]
    : []
  const text = [
    ...(contact.length ? ['CONTACT (zelf ingevuld)', ...contact, ''] : []),
    line('Apparaat', `${s.device?.type}, ${s.device?.viewport}, ${s.device?.browser}`),
    '',
    `Testsessie ${id} (${b.group === 'klant' ? 'klant' : 'nieuwe bezoeker'}), ${b.status}.`,
    '',
    line('Siteversie', s.site ? site : 'test-1 (geen versie in de sessie)'),
    line('Profiel', profile),
    line('Begonnen', dutchTime(s.started)),
    line('Klaar', dutchTime(s.ended)),
    line('Duur', `${s.minutes} minuten`),
    line('Laatste stap', s.step),
    line('Vorige gebruikt', `${s.back ?? 0}x`),
    '',
    ...first,
    'ANTWOORDEN',
    ...s.answers.filter((a) => !isB3(a.id)).flatMap((a) => [`${a.id}. ${a.q}`, `   ${a.a || '-'}`]),
    '',
    'TAKEN',
    ...s.tasks.flatMap((t) => t.id.startsWith('b3_') ? [
      `${t.title[0].toUpperCase()}${t.title.slice(1)}`,
      `   ${line('Tijd', t.seconds == null ? 'niet gedaan' : `${t.seconds} seconden`)}`,
      `   ${line('Klikken', t.clicks)}`,
      `   ${line('Muisafstand', t.mouseScreens ? `${t.mouseScreens} schermbreedtes` : t.taps ? `geen muis, ${t.taps} tikken` : '-')}`,
    ] : [
      `Taak ${t.id.slice(1)}: ${t.title}`,
      `   ${line('Tijd', t.seconds == null ? 'niet gedaan' : `${t.seconds} seconden`)}`,
      `   ${line('Afgerond', t.result === 'klaar' ? 'ja, klaar' : t.result === 'vast' ? 'nee, kwam er niet uit' : t.result)}`,
      `   ${line('Vastgelopen', t.stuck ? 'ja' : 'nee')}`,
      `   ${line("Pagina's", t.pages.join(' > '))}`,
      `   ${line('Klikken', t.clicks)}`,
      `   ${line('Langst bekeken (hover)', (t.hoverTop ?? []).map((h) => `${h.label} ${h.seconds}s`).join(', '))}`,
      `   ${line('Boze klikken (3 snel op dezelfde plek)', list(t.rageClicks))}`,
      `   ${line('Klikken op iets dat niet klikbaar is', list(t.deadClicks))}`,
      `   ${line('Muisafstand', t.mouseScreens ? `${t.mouseScreens} schermbreedtes` : t.taps ? `geen muis, ${t.taps} tikken` : '-')}`,
      ...(t.id === 't4' ? [`   ${line('Spel geopend', t.previewOpened ? `ja, ${t.previewSeconds} seconden` : 'nee')}`] : []),
    ]),
    '',
    `In de bijlagen: de hele sessie als json (met ${s.events.length} gebeurtenissen en het muispad, te openen in /test/viewer.html) en de antwoorden als csv.`,
  ].join('\n')
  // site_versie last, so the columns of test 1 csv files stay in the same place
  const head = ['deelnemer', 'groep', 'profiel', 'status', 'vraag_id', 'vraag', 'antwoord', 'site_versie']
  const rows = s.answers.map((a) => [id, b.group, profile, b.status, a.id, a.q, a.a, site].map(csvCell).join(','))
  const csv = '﻿' + [head.join(','), ...rows].join('\r\n')
  const name = `ig-test-${b.group}-${id}-${b.status}`
  return {
    subject,
    text,
    attachments: [
      { filename: `${name}.json`, content: Buffer.from(JSON.stringify(b.session)) },
      { filename: `${name}.csv`, content: Buffer.from(csv) },
    ],
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET' && req.query?.ping) {
    return res.status(200).json({ ok: true, resend: !!process.env.RESEND_API_KEY, mailTo: !!process.env.MAIL_TO })
  }
  if (req.method !== 'POST') return res.status(400).json({ error: 'alleen POST' })
  // fetch sends json (Vercel parses it), sendBeacon sends text/plain: then the body is a string (or a
  // Buffer for an unknown type) and is parsed here
  let body: unknown = req.body
  if (Buffer.isBuffer(body)) body = body.toString('utf8')
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return res.status(400).json({ error: 'geen json' })
    }
  }
  const length = Number(req.headers['content-length'] ?? 0) || Buffer.byteLength(JSON.stringify(body ?? ''))
  const why = check(body, length)
  if (why) return res.status(400).json({ error: why })

  const mail = buildMail(body as Body)
  if (process.env.MAIL_DRY === '1') {
    console.log(`\n--- ${mail.subject} ---\n${mail.text}\n(${mail.attachments.map((a) => `${a.filename} ${a.content.length} bytes`).join(', ')})`)
    return res.status(200).json({ ok: true, dry: true })
  }
  const key = process.env.RESEND_API_KEY
  const to = process.env.MAIL_TO
  if (!key || !to) {
    console.error('api/submit: RESEND_API_KEY or MAIL_TO is not set')
    return res.status(500).json({ error: 'RESEND_API_KEY of MAIL_TO ontbreekt' })
  }
  try {
    const { error } = await new Resend(key).emails.send({
      from: process.env.MAIL_FROM || 'onboarding@resend.dev',
      to,
      subject: mail.subject,
      text: mail.text,
      attachments: mail.attachments,
    })
    if (error) {
      console.error('api/submit: Resend error', error)
      return res.status(502).json({ error: error.message })
    }
  } catch (e) {
    console.error('api/submit: Resend failed', e)
    return res.status(502).json({ error: 'versturen mislukt' })
  }
  return res.status(200).json({ ok: true })
}
