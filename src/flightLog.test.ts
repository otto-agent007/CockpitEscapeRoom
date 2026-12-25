import { afterEach, expect, test, vi } from 'vitest'
import { createInitialState, gameReducer } from './game/state'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.resetModules()
})

test('sharing is optional and never includes answers, text or a saved game', async () => {
  vi.useFakeTimers()
  const send = vi.fn().mockResolvedValue({})
  vi.stubGlobal('fetch', send)
  vi.stubGlobal('location', {hostname:'captainskey.vercel.app'})
  vi.stubGlobal('document', {hidden:false})
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('matchMedia', () => ({matches:true}))
  vi.stubGlobal('localStorage', {getItem:()=>null, setItem:vi.fn()})
  const log = await import('./flightLog')
  log.introStarted()
  vi.advanceTimersByTime(2000)
  expect(send).not.toHaveBeenCalled()
  log.chooseSharing(true)
  log.introStarted()
  log.startPressed(true)
  const initial = gameReducer(createInitialState(), {type:'START'})
  log.observe(initial,false)
  log.observe({...initial, hintsUsed:1, airbusQualificationAnswer:'private answer'},false)
  vi.advanceTimersByTime(2000)
  expect(send).toHaveBeenCalledTimes(1)
  const options = send.mock.calls[0]![1]
  expect(options.credentials).toBe('omit')
  expect(options.body).not.toContain('private answer')
  expect(JSON.parse(options.body)).toMatchObject({
    resumed:false, early:true, stages:{controlCheck:{hints:1}},
  })
  log.chooseSharing(false)
  log.observe(initial,false)
  vi.advanceTimersByTime(2000)
  expect(send).toHaveBeenCalledTimes(1)
})
