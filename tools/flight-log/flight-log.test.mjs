import { test } from 'vitest'
import assert from 'node:assert/strict'
import { valid, handler, save, report } from '../../server/flight-log.mjs'
import { stageOf } from '../../src/flightLog.ts'
import { createInitialState } from '../../src/game/state.ts'
import { randomUUID } from 'node:crypto'

const counters = { seconds: 20, retries: 1, hints: 0, errors: 0 }
const fresh = { id: randomUUID(), seq: 1, resumed: false, touch: true, early: false,
  last: 'intro', stages: {intro:counters} }
const env = { VERCEL_ENV:'production', BLOB_READ_WRITE_TOKEN:'test', FLIGHT_LOG_PASSWORD:randomUUID() }
const host = 'captainskey.vercel.app'
const headers = {host, origin:'https://' + host, 'content-type':'application/json'}
const auth = 'Basic ' + Buffer.from('captain:' + env.FLIGHT_LOG_PASSWORD).toString('base64')
function fake() {
  let version = 0
  return {
    rows: [],
    BlobPreconditionFailedError: class extends Error {},
    async get() {
      return version ? {blob:{etag:String(version)}, stream:JSON.stringify(this.rows)} : null
    },
    async put(path,data,options) {
      assert.equal(options.access,'private')
      assert.equal(options.ttlDays, undefined, 'a TTL doubles the billed operations of every write')
      if (version && options.ifMatch !== String(version)) throw new this.BlobPreconditionFailedError()
      this.rows=JSON.parse(data)
      version++
    }
  }
}
async function request(method, overrides={}, config=env, store=fake(), body=fresh) {
  const response = {headers:{}, setHeader(k,v){this.headers[k]=v}, status(code){this.code=code;return this}, end(data){this.data=data}}
  await handler(store,config)({method,headers:{...headers,...overrides},body},response)
  return response
}
test('rejects free text, unrecognized fields, unknown stages and invalid numbers',()=>{
  assert.ok(valid(fresh))
  for(const change of [{answer:'private'}, {id:'name'}, {last:'constructor'}, {seq:-1},
    {stages:{intro:{...counters,answer:'private'}}}, {stages:{intro:{...counters,hints:Infinity}}}])
    assert.ok(!valid({...fresh,...change}))
})
test('invalid authorization always challenges before reading private storage', async () => {
  let reads = 0
  const store = { async get() { reads++; return null } }
  const wrong = 'Basic ' + Buffer.from('captain:' + randomUUID()).toString('base64')
  for (const authorization of [undefined, '', 'Bearer test', wrong, auth.slice(0, -1),
    auth + 'A', auth.slice(0, -1) + 'é', [auth]]) {
    const result = await request('GET', {authorization}, env, store)
    assert.equal(result.code, 401)
    assert.equal(result.headers['WWW-Authenticate'], 'Basic realm="Flight log"')
    assert.equal(result.data, undefined)
  }
  assert.equal(reads, 0)
  assert.equal((await request('GET', {authorization:auth}, env, store)).code, 200)
  assert.equal(reads, 1)
})
test('production only, private reads and same-origin writes',async()=>{
  const store=fake()
  assert.equal((await request('GET')).code,401)
  assert.equal((await request('GET',{authorization:auth},{})).code,503)
  assert.equal((await request('POST',{}, {...env,VERCEL_ENV:'preview'})).code,503)
  assert.equal((await request('POST',{origin:'null'})).code,403)
  assert.equal((await request('POST',{'content-length':4097})).code,413)
  assert.equal((await request('POST',{},env,store,{...fresh,name:'bad'})).code,400)
  assert.equal((await request('POST',{},env,store)).code,204)
  const result=await request('GET',{authorization:auth},env,store)
  assert.equal(result.code,200)
  assert.ok(result.data.includes('Cinematic') && !result.data.includes(fresh.id))
})
test('concurrent and out-of-order snapshots preserve newest counts',async()=>{
  const store=fake()
  await Promise.all([save(store,fresh),save(store,{...fresh,id:randomUUID()})])
  await save(store,{...fresh,seq:3})
  await save(store,{...fresh,seq:2})
  assert.equal(store.rows.length,2)
  assert.equal(store.rows[0].seq,3)
})
test('resume into reward never inflates fresh completion rate',()=>{
  const html=report([fresh,{...fresh,resumed:true,stages:{reward:counters}}])
  assert.match(html,/0 of 1 new starts/)
  assert.match(report([]),/No shared sessions/)
})

test('accepts either Blob credential and stays off without one',async()=>{
  const { BLOB_READ_WRITE_TOKEN, ...base } = env
  assert.equal((await request('POST',{},{...base,BLOB_STORE_ID:'store_test'})).code,204)
  assert.equal((await request('POST',{},{...base,BLOB_READ_WRITE_TOKEN})).code,204)
  assert.equal((await request('POST',{},base)).code,503)
})
test('every game stage is accepted by the server and none is reported as the cinematic',()=>{
  const state = createInitialState()
  const dc9 = ['controlCheck','instrumentScan','memphisDeparture','homeOperations','intro','routeRecord',
    'shutdown','qualification','keyReveal','complete'].map(stage => ({...state, phase:'dc9', dc9:{...state.dc9, stage}}))
  const airbus = ['qualification','hub','stormLine','engineOut'].map(location =>
    ({...state, phase:'airbus', airbusSimulator:{...state.airbusSimulator, location}}))
  const names = [...dc9, ...airbus, ...['locker','reward','mars'].map(phase => ({...state, phase})),
    {...state, phase:'airbus', completedPuzzles:['airbus']}].map(stageOf)
  assert.equal(new Set(names).size, names.length)
  assert.ok(!names.includes('intro'))
  for (const last of names) assert.ok(valid({...fresh, last, stages:{[last]:counters}}), last)
})
