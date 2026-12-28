import { timingSafeEqual } from 'node:crypto'

const stages = {
  entry: 'Entry', intro: 'Cinematic', start: 'Press Start', controlCheck: 'DC-9 controls',
  instrumentScan: 'Instrument scan', memphisDeparture: 'Memphis departure',
  homeOperations: 'Home log', routeBriefing: 'Route briefing', routeRecord: 'Route record', shutdown: 'Shutdown',
  qualification: 'ATP check', keyReveal: 'Key reveal', complete: 'DC-9 complete',
  locker: 'Locker', a320_qualification: 'A320 controls', a320_hub: 'Scenario hub',
  a320_stormLine: 'Storm Line', a320_engineOut: 'Engine-Out', qualified: 'A320 complete',
  reward: 'Reward', mars: 'Arcade',
}
const exact = (x, keys) => x && typeof x === 'object' && !Array.isArray(x)
  && Object.keys(x).sort().join('|') === keys.split(' ').sort().join('|')
  && Object.keys(x).length === keys.split(' ').length
const count = (n, limit) => Number.isSafeInteger(n) && n >= 0 && n <= limit
export function valid(x) {
  return exact(x, 'id seq resumed touch early last stages')
    && typeof x.id === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(x.id)
    && count(x.seq, 100000) && x.seq > 0
    && [x.resumed, x.touch, x.early].every(v => typeof v === 'boolean')
    && typeof x.last === 'string' && Object.hasOwn(stages, x.last)
    && x.stages && typeof x.stages === 'object' && Object.hasOwn(x.stages, x.last)
    && Object.entries(x.stages).every(([k,v]) => Object.hasOwn(stages,k)
      && exact(v, 'seconds hints errors retries') && count(v.seconds,86400)
      && [v.hints,v.errors,v.retries].every(n => count(n,10000)))
}
const file = 'captain/v1.json'
const since = () => Date.now() - 30 * 86400000
async function read(store) {
  const result = await store.get(file, {access:'private', useCache:false})
  if (!result) return { rows: [] }
  const rows = await new Response(result.stream).json()
  return { rows: rows.filter(r => r.at > since()), etag: result.blob.etag }
}
export async function save(store, snapshot) {
  for (let i=0; i<4; i++) {
    const {rows, etag} = await read(store)
    const old = rows.find(r => r.id === snapshot.id)
    if (old && old.seq >= snapshot.seq) return
    const data = [{...snapshot, at:Date.now()}, ...rows.filter(r => r !== old)].slice(0,500)
    try {
      await store.put(file, JSON.stringify(data), {
        access:'private', addRandomSuffix:false,
        ...(etag ? {allowOverwrite:true, ifMatch:etag} : {allowOverwrite:false}),
      })
      return
    } catch (e) {
      if (i === 3 || (etag && !(e instanceof store.BlobPreconditionFailedError))) throw e
      await new Promise(resolve => setTimeout(resolve, 25 + Math.random()*100))
    }
  }
}

// Compare the live Basic header directly. No password digest is stored.
function authorized(header, key) {
  if (typeof header !== 'string') return false
  const expected = Buffer.from('Basic ' + Buffer.from('captain:' + key).toString('base64'))
  const supplied = Buffer.from(header)
  return supplied.length === expected.length && timingSafeEqual(supplied, expected)
}

export function handler(store, env) {
  return async (req,res) => {
    res.setHeader('Cache-Control','private, no-store')
    res.setHeader('X-Robots-Tag','noindex, nofollow')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
    const end = status => res.status(status).end()
    const key = env.FLIGHT_LOG_PASSWORD
    // Vercel connects a store with BLOB_STORE_ID and OIDC by default; the static token is opt-in.
    const storage = env.BLOB_STORE_ID || env.BLOB_READ_WRITE_TOKEN
    if (env.VERCEL_ENV !== 'production' || !storage || !key || key.length < 24) return end(503)
    try {
      if (req.method === 'GET') {
        if (!authorized(req.headers.authorization, key)) {
          res.setHeader('WWW-Authenticate','Basic realm="Flight log"')
          return end(401)
        }
        const {rows} = await read(store)
        res.setHeader('Content-Type','text/html; charset=utf-8')
        return res.status(200).end(report(rows))
      }
      if (req.method !== 'POST') return end(405)
      if (!['captainskey.vercel.app','cockpit-escape-room.vercel.app'].includes(req.headers.host)
        || req.headers.origin !== 'https://' + req.headers.host) return end(403)
      if (req.headers['content-type'] !== 'application/json') return end(415)
      if (+req.headers['content-length'] > 4096) return end(413)
      const body = req.body
      if (JSON.stringify(body ?? null).length > 4096 || !valid(body)) return end(400)
      await save(store,body)
      return end(204)
    } catch { return end(503) }
  }
}
const pct = (n,d) => d ? Math.round(100*n/d)+'%' : '—'
const clock = seconds => Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
const sum = a => a.reduce((x,y) => x+y,0)
export function report(rows) {
  const fresh = rows.filter(r => !r.resumed && r.stages.intro)
  const won = fresh.filter(r => r.stages.reward)
  const play = rows.map(r => sum(Object.values(r.stages).map(s => s.seconds))).sort((a,b)=>a-b)
  const median = play.length ? clock(Math.round((play[Math.floor((play.length-1)/2)]+play[Math.floor(play.length/2)])/2)) : '—'
  const card = (title,value) => '<section>'+title+'<strong>'+value+'</strong></section>'
  const table = Object.entries(stages).map(([id,name]) => {
    const a = rows.filter(r => r.stages[id])
    if (!a.length) return ''
    const total = k => sum(a.map(r => r.stages[id][k]))
    const last = a.filter(r => r.last === id).length
    return '<tr><th>'+name+'</th><td>'+a.length+'</td><td>'+clock(Math.round(total('seconds')/a.length))+'</td><td>'+total('retries')+'</td><td>'+total('hints')+'</td><td>'+total('errors')+'</td><td>'+last+'</td></tr>'
  }).join('')
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Flight log · The Captain’s Key</title><style>
*{box-sizing:border-box}body{margin:auto;max-width:1060px;padding:5vw 20px;background:#0b1926;color:#eef6fc;font:16px/1.5 system-ui}
header{color:#efc883;letter-spacing:.14em;font-size:12px;font-weight:700}h1{font:normal clamp(36px,6vw,64px) Georgia;margin:12px 0}
p,section{color:#b4cbda}article{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
section{padding:16px;border:1px solid #2c485c;background:#12283a;border-radius:12px;font-size:14px}
strong{display:block;color:#8be2cc;font-size:30px}div{overflow:auto}table{width:100%;border-collapse:collapse;white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums}
td,th{padding:12px;border-bottom:1px solid #2c485c}th:first-child{text-align:left}thead{color:#efc883;font-size:14px}tbody tr:hover{background:#17344a}small{color:#aac1ce}
</style><header>THE CAPTAIN’S KEY &nbsp; / &nbsp; PRIVATE</header><h1>Flight log</h1>
<p>Last 30 days · Up to 500 most recently updated sessions · ${new Date().toISOString().slice(0,16).replace('T',' ')} UTC</p>
<article>${card('New starts',fresh.length)}${card('Resumed',rows.filter(r=>r.resumed).length)}${card('Start to reward',pct(won.length,fresh.length))}${card('Median time',median)}${card('Arcade visits',rows.filter(r=>r.stages.mars).length)}</article>
<p>${won.length} of ${fresh.length} new starts reached the reward in the same session. ${fresh.filter(r=>r.early).length} pressed Start before the intro ended.</p>
<h2>Stage breakdown</h2>${table ? '<div tabindex="0"><table><thead><tr><th>Stage</th><th>Reached</th><th>Avg time</th><th>Retries</th><th>Hints</th><th>Load errors</th><th>Last seen</th></tr></thead><tbody>'+table+'</tbody></table></div>' : '<p>No shared sessions yet.</p>'}
<p>Coarse pointer (usually touch) · ${rows.filter(r=>r.touch).length} sessions. Other · ${rows.filter(r=>!r.touch).length} sessions.</p>
<small>Opted-in sessions only. A reload starts another session. Time is visible tab time (m:ss), including idle time. Retries count recorded attempt increases. Last seen includes pauses and ongoing sessions. Client reports are best effort and unverified.</small></html>`
}
