import type { GameState } from './game/state'

const preference = 'captain:share-play-stats'
export function available() {
  return ['captainskey.vercel.app', 'cockpit-escape-room.vercel.app'].includes(location.hostname)
    && navigator.doNotTrack !== '1' && !Reflect.get(navigator, 'globalPrivacyControl')
}
let enabled = false
try { enabled = available() && localStorage.getItem(preference) === 'yes' } catch { /* private mode */ }
export function sharing() { return enabled }
export function chooseSharing(value: boolean) {
  enabled = value && available()
  try { localStorage.setItem(preference, enabled ? 'yes' : 'no') } catch { /* page only */ }
  if (!enabled) run = undefined
}

type Stats = { seconds: number; hints: number; retries: number; errors: number }
type Run = {
  id: string; seq: number; resumed: boolean; touch: boolean; early: boolean
  last: string; stages: Record<string, Stats>
}
let run: Run | undefined
let previous: GameState | undefined
let tick = 0
let visible = false
let pending: number | undefined

function elapsed() {
  const now = performance.now()
  if (run && visible) {
    const row = run.stages[run.last]!
    row.seconds = Math.min(86400, row.seconds + (now - tick) / 1000)
  }
  visible = !document.hidden
  tick = now
}
function flush() {
  clearTimeout(pending)
  pending = undefined
  if (!run || !enabled) return
  elapsed()
  run.seq++
  const body = JSON.stringify(run, (key, value) => key === 'seconds' ? Math.round(value) : value)
  void fetch('/api/flight-log', {
    method: 'POST', body, headers: { 'Content-Type': 'application/json' },
    keepalive: true, credentials: 'omit', mode: 'same-origin', redirect: 'error', referrerPolicy: 'origin',
  }).catch(() => { /* The next snapshot includes all counters. */ })
}
function schedule() {
  if (!pending) pending = window.setTimeout(flush, 1200)
}
function enter(stage: string, resumed = false) {
  if (!enabled || !crypto.randomUUID) return
  elapsed()
  run ??= {
    id: crypto.randomUUID(), seq: 0, resumed, touch: matchMedia('(pointer: coarse)').matches,
    early: false, last: stage, stages: {},
  }
  run.last = stage
  run.stages[stage] ??= { seconds: 0, hints: 0, retries: 0, errors: 0 }
  schedule()
}
export function introStarted() { enter('intro') }
export function startPressed(early: boolean) {
  if (run) run.early = early
  enter('start')
}
export function loadingFailed() {
  if (!enabled) return
  if (!run) enter('entry')
  if (run) { run.stages[run.last]!.errors++; schedule() }
}
export function stageOf(s: GameState) {
  // The DC-9 stage 'intro' follows the home log; 'intro' in a report means the cinematic.
  if (s.phase === 'dc9') return s.dc9.stage === 'intro' ? 'routeBriefing' : s.dc9.stage
  if (s.phase === 'airbus') return s.completedPuzzles.includes('airbus') ? 'qualified' : 'a320_' + s.airbusSimulator.location
  return s.phase
}
const sum = (record: Record<string, number | undefined>) =>
  Object.values(record).reduce<number>((n, value) => n + (value ?? 0), 0)
function retries(s: GameState) {
  const d = s.dc9, a = s.airbusSimulator
  return [d.instrumentScan.attempts, d.routeAttempts, d.secureAttempts, sum(d.departure.attempts),
    sum(s.lockerAttempts), sum(a.stormLine.attempts), sum(a.engineOut.attempts), sum(a.workload.attempts)]
}
export function observe(s: GameState, arcade: boolean) {
  const before = previous
  previous = s
  if (!enabled) return
  if (s.phase === 'briefing' && !arcade) {
    if (before && before.phase !== 'briefing') { flush(); run = undefined }
    return
  }
  const next = arcade ? 'mars' : stageOf(s)
  if (before && run) {
    const row = run.stages[run.last]!
    const old = retries(before)
    const delta = retries(s).reduce((n, count, i) => n + Math.max(0, count - old[i]!), 0)
    const hints = Math.max(0, s.hintsUsed - before.hintsUsed)
    row.retries += delta
    row.hints += hints
    if (delta || hints) schedule()
  }
  if (run?.last !== next) enter(next, !run)
}
export function listenForPauses() {
  function visibility() {
    elapsed()
    if (document.hidden) flush()
  }
  // Hiding the page already saved; only save here if that event was missed or a change is waiting.
  function leave() {
    if (visible || pending) flush()
  }
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('pagehide', leave)
  return () => {
    document.removeEventListener('visibilitychange', visibility)
    window.removeEventListener('pagehide', leave)
  }
}
