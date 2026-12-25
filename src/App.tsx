import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Hud } from './components/Hud'
import { GameIntro } from './components/GameIntro'
import { CockpitOrientation } from './components/CockpitOrientation'
import { LockerTransition, type LockerIntroStage } from './components/LockerTransition'
import { AirbusCompletionCelebration, CaptainHatCelebration } from './components/QualificationCelebration'
import { SceneHelp } from './components/SceneHelp'
import { MarsArcade } from './components/MarsArcade'
import { dc9LegacyFlow, gameCopy, lockerFlow, type AirbusControl, type LockerMemoryId } from './game/config'
import { dc9InstrumentIdFromGameId } from './game/dc9FlightDeck'
import { useDc9FlightControls } from './game/useDc9FlightControls'
import { useDc9MemphisDeparture } from './game/useDc9MemphisDeparture'
import type { Dc9ControlState } from './game/dc9Input'
import type { EngineOutCheckpoint, EngineOutTrait } from './game/airbusEngineOut'
import type { StormLineCheckpoint, StormLineTrait } from './game/airbusSimulator'
import {
  deriveAirbusWorkloadTask,
  type AirbusWorkloadAction,
  type AirbusWorkloadTaskId,
} from './game/airbusWorkload'
import { isLockerMemoryAvailable, PUZZLE_IDS, type CockpitOrientationId } from './game/state'
import { deriveCockpitOrientationDecision } from './game/cockpitOrientationState'
import { clearGameState } from './game/storage'
import { blessMediaForSound } from './game/mediaUnlock'
import { inPageFullscreen, pageFullscreenAvailable, requestPageFullscreen, runningFromHomeScreen, togglePageFullscreen } from './game/pageFullscreen'
import { HomeScreenHelp } from './components/HomeScreenHelp'
import { useAirbusSimulator } from './game/useAirbusSimulator'
import { listenForPauses, loadingFailed, observe } from './flightLog'
import { useGame } from './game/useGame'
import { loadMarsArcadeUnlock, saveMarsArcadeUnlock } from './game/marsArcadeUnlock'
import { useMarsArcadeShortcut } from './game/useMarsArcadeShortcut'
import type { AirbusHotspotScreenPositions, AirbusLoadState, Dc9HotspotScreenPositions, Dc9LoadState, LockerCameraCue, LockerLoadState } from './scenes/PrototypeScene'
import {
  attachDc9MemphisEnvironmentState,
  type Dc9MemphisLoadState,
} from './scenes/dc9MemphisLoadState'

const PrototypeScene = lazy(async () => {
  const module = await import('./scenes/PrototypeScene')
  return { default: module.PrototypeScene }
})

const Dc9Chapter = lazy(async () => {
  const module = await import('./components/dc9/Dc9Chapter')
  return { default: module.Dc9Chapter }
})

const RewardExperience = lazy(async () => {
  const module = await import('./components/RewardExperience')
  return { default: module.RewardExperience }
})

const LOCKER_INTRO_TIMINGS = {
  fadeToBlack: 900,
  blackPause: 600,
  titleIn: 1_400,
  titleHold: 2_800,
  titleOut: 700,
  revealLocker: 1_100,
  wideHold: 800,
} as const

const REDUCED_LOCKER_INTRO_TIMINGS = {
  fadeToBlack: 250,
  blackPause: 200,
  titleIn: 20,
  titleHold: 1_500,
  titleOut: 20,
  revealLocker: 250,
  wideHold: 0,
} as const

const AIRBUS_STORM_TRANSITION_MS = 1_250

const LOCKER_HAT_HOLD_MS = 2_000

// The chapter loading pages hold briefly even on a warm cache so they read as a scene
// transition rather than a flash, then cross-fade into the live cockpit.
const CHAPTER_LOADER_MINIMUM_MS = 600
const CHAPTER_LOADER_FADE_MS = 450

type Dc9EntryStage = 'idle' | 'fade-out' | 'waiting-for-cockpit' | 'fade-in'
type LockerHatFinaleStage = 'idle' | 'moving' | 'holding' | 'ready'

function Dc9EntryTransition({
  stage,
  reducedMotion,
  onFadeInComplete,
}: {
  stage: Exclude<Dc9EntryStage, 'idle'>
  reducedMotion: boolean
  onFadeInComplete: () => void
}) {
  useEffect(() => {
    if (stage !== 'fade-in') return
    const fallback = window.setTimeout(onFadeInComplete, reducedMotion ? 50 : 1_500)
    return () => window.clearTimeout(fallback)
  }, [onFadeInComplete, reducedMotion, stage])

  return (
    <div
      className={`dc9-entry-transition dc9-entry-transition--${stage}`}
      data-stage={stage}
      aria-hidden="true"
      onAnimationEnd={stage === 'fade-in' ? onFadeInComplete : undefined}
    />
  )
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  return reduced
}

function shouldSkipPrototypeScene(): boolean {
  if (typeof window === 'undefined') return false
  return new URLSearchParams(window.location.search).get('skip3d') === '1'
}

function isTypingTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
}

function AirbusLoader({ state, fading, onRetry, onFallback }: { state: AirbusLoadState; fading: boolean; onRetry: () => void; onFallback: () => void }) {
  const loadedMb = (state.loadedBytes / 1_000_000).toFixed(1)
  const totalMb = state.totalBytes ? (state.totalBytes / 1_000_000).toFixed(1) : null
  const percentage = 'percentage' in state ? state.percentage : undefined
  return (
    <section className={`chapter-loader airbus-loader${fading ? ' chapter-loader--fading' : ''}`} aria-labelledby="airbus-loader-title">
      <img src={`${import.meta.env.BASE_URL}images/a320-game-ready-captain.png`} alt="Game-ready Airbus A320 cockpit viewed from the captain seat" />
      <div className="chapter-loader-shade" />
      <div className="chapter-loader-content">
        <p className="eyebrow">CockpitEscapeRoom</p>
        <h1 id="airbus-loader-title">Airbus A320 Pop T Captain Mode</h1>
        <p className="chapter-loader-quote">One of the most beautiful offices on earth.</p>
        <p>Modern technology, earned command, and the view from the left seat.</p>
        {state.status === 'error' ? (
          <div className="chapter-loader-error" role="alert">
            <strong>{state.message}</strong>
            <div><button type="button" className="primary-button" onClick={onRetry}>Retry 3D</button><button type="button" className="secondary-button" onClick={onFallback}>Continue with accessible controls</button></div>
          </div>
        ) : (
          <div className="chapter-loader-progress" role="status" aria-live="polite">
            <div><span>Preparing the A320 cockpit</span><strong>{percentage !== undefined ? `${percentage}%` : `${loadedMb} MB`}</strong></div>
            <progress max={100} value={percentage ?? 0} />
            <small>{totalMb ? `${loadedMb} of ${totalMb} MB downloaded` : `${loadedMb} MB downloaded`}</small>
          </div>
        )}
      </div>
    </section>
  )
}

function Dc9Loader({ state, environment, fading }: {
  state: Dc9LoadState
  environment: Dc9MemphisLoadState
  fading: boolean
}) {
  // Once the cockpit is ready the page is waiting on the Memphis ramp, so it reports that
  // asset rather than leaving a finished cockpit bar sitting at 100% with a stale caption.
  const waitingOnEnvironment = state.status === 'ready' && environment.status === 'loading'
  const source = waitingOnEnvironment ? environment : state
  const label = waitingOnEnvironment ? 'Preparing the Memphis ramp outside' : 'Preparing the DC-9-32 flight deck'
  const loadedMb = ((source.loadedBytes ?? 0) / 1_000_000).toFixed(1)
  const totalMb = source.totalBytes ? (source.totalBytes / 1_000_000).toFixed(1) : null
  const { percentage } = source
  return (
    <section className={`chapter-loader dc9-loader${fading ? ' chapter-loader--fading' : ''}`} aria-labelledby="dc9-loader-title">
      <img src={`${import.meta.env.BASE_URL}images/dc9-game-ready-first-officer.png`} alt="DC-9-32 flight deck seen from the first-officer seat" />
      <div className="chapter-loader-shade" />
      <div className="chapter-loader-content">
        <p className="eyebrow">CockpitEscapeRoom</p>
        <h1 id="dc9-loader-title">DC-9 First-Officer Final Flight Log</h1>
        <p className="chapter-loader-quote">Every hour of it hand-flown.</p>
        <p>The right seat, six dials in a fixed scan, and the routes that built a career.</p>
        <div className="chapter-loader-progress" role="status" aria-live="polite">
          <div><span>{label}</span><strong>{percentage !== undefined ? `${percentage}%` : `${loadedMb} MB`}</strong></div>
          <progress max={100} value={percentage ?? 0} />
          <small>{totalMb ? `${loadedMb} of ${totalMb} MB downloaded` : `${loadedMb} MB downloaded`}</small>
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const game = useGame()
  const [completedOnce, setCompletedOnce] = useState(() => loadMarsArcadeUnlock())
  const [arcadeOpen, setArcadeOpen] = useState(false)
  useEffect(listenForPauses, [])
  useEffect(() => { observe(game.state, arcadeOpen) }, [game.state, arcadeOpen])
  const [resumeTribute, setResumeTribute] = useState(false)
  const [unlockSaveRequest, setUnlockSaveRequest] = useState(0)
  const restoreGameFocus = useRef(false)
  const openArcade = useCallback(() => setArcadeOpen(true), [])
  const closeArcade = useCallback(() => {
    restoreGameFocus.current = true
    setArcadeOpen(false)
  }, [])
  useEffect(() => {
    if (arcadeOpen || !restoreGameFocus.current) return
    // A frame callback can run before React replaces the old arcade main.
    restoreGameFocus.current = false
    document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true })
  }, [arcadeOpen])
  const completeJourney = useCallback(() => {
    setCompletedOnce(true)
    setResumeTribute(true)
    setUnlockSaveRequest(request => request + 1)
  }, [])
  const resetTribute = useCallback(() => setResumeTribute(false), [])
  useMarsArcadeShortcut(completedOnce && !arcadeOpen, openArcade)
  useEffect(() => {
    // Publish earned access after the shortcut effect has installed its listener.
    // Input can arrive immediately when another observer sees this record.
    if (completedOnce && unlockSaveRequest > 0) saveMarsArcadeUnlock()
  }, [completedOnce, unlockSaveRequest])

  if (arcadeOpen && completedOnce) {
    return <MarsArcade onClose={closeArcade} />
  }
  return <GameApp game={game} onJourneyComplete={completeJourney} resumeTribute={resumeTribute} onTributeReset={resetTribute} onOpenArcade={completedOnce ? openArcade : undefined} />
}

function GameApp({ game, onJourneyComplete, resumeTribute, onTributeReset, onOpenArcade }: { game: ReturnType<typeof useGame>; onJourneyComplete: () => void; resumeTribute: boolean; onTributeReset: () => void; onOpenArcade?: () => void }) {
  const { state, dispatch } = game
  const reducedMotion = useReducedMotion()
  const skipPrototypeScene = shouldSkipPrototypeScene()
  const shellRef = useRef<HTMLElement>(null)
  const helpTriggerRef = useRef<HTMLButtonElement>(null)
  const fullscreenButtonRef = useRef<HTMLButtonElement>(null)
  // Opened from a Home Screen icon there are no browser bars left to hide.
  const [openedFromHomeScreen] = useState(() => runningFromHomeScreen(window))
  const [homeScreenHelpOpen, setHomeScreenHelpOpen] = useState(false)
  const loaderStartedAtRef = useRef(0)
  const dc9LoaderStartedAtRef = useRef(0)
  const [airbusLoadState, setAirbusLoadState] = useState<AirbusLoadState>({ status: 'loading', loadedBytes: 0 })
  const [airbusRetryToken, setAirbusRetryToken] = useState(0)
  const [lockerRetryToken, setLockerRetryToken] = useState(0)
  const [lockerLoadState, setLockerLoadState] = useState<LockerLoadState>({ status: 'idle' })
  const [dc9LoadState, setDc9LoadState] = useState<Dc9LoadState>({ status: 'idle' })
  const [dc9MemphisLoadState, setDc9MemphisLoadState] = useState<Dc9MemphisLoadState>({ status: 'idle' })
  const failedLoad = [dc9LoadState, dc9MemphisLoadState, lockerLoadState, airbusLoadState]
    .some(load => load.status === 'error')
  useEffect(() => { if (failedLoad) loadingFailed() }, [failedLoad])
  const [dc9MemphisRetryToken, setDc9MemphisRetryToken] = useState(0)
  const [dc9Hotspots, setDc9Hotspots] = useState<Dc9HotspotScreenPositions>({})
  const [dc9EntryStage, setDc9EntryStage] = useState<Dc9EntryStage>('idle')
  const [cameraResetRevision, setCameraResetRevision] = useState(0)
  const [helpOpen, setHelpOpen] = useState(false)
  const [showAirbusLoader, setShowAirbusLoader] = useState(true)
  const [airbusLoaderFading, setAirbusLoaderFading] = useState(false)
  const [showDc9Loader, setShowDc9Loader] = useState(true)
  const [dc9LoaderFading, setDc9LoaderFading] = useState(false)
  const [airbusHotspots, setAirbusHotspots] = useState<AirbusHotspotScreenPositions>({})
  const [selectedAirbusCard, setSelectedAirbusCard] = useState<string | null>(null)
  const [selectedLockerMemory, setSelectedLockerMemory] = useState<LockerMemoryId | null>(null)
  const [pendingLockerMemoryFocus, setPendingLockerMemoryFocus] = useState<LockerMemoryId | null>(null)
  const [lastAutoFocusedLockerMemory, setLastAutoFocusedLockerMemory] = useState<LockerMemoryId | null>(null)
  const pendingLockerIntroOnLoad = state.phase === 'locker' && !state.lockerIntroCompleted
  const [lockerIntroStage, setLockerIntroStage] = useState<LockerIntroStage>(pendingLockerIntroOnLoad ? 'black-pause' : 'idle')
  const [lockerCameraCue, setLockerCameraCue] = useState<LockerCameraCue>(
    pendingLockerIntroOnLoad
      ? 'entry-wide'
      : state.lockerCompleted.includes('wings')
        ? 'wings-focus'
        : state.lockerCompleted.includes('chargingBull')
          ? 'bull-focus'
          : state.lockerCompleted.includes('baseball')
            ? 'baseball-focus'
            : 'watch-focus',
  )
  const [lockerCameraImmediate, setLockerCameraImmediate] = useState(state.phase === 'locker' && reducedMotion)
  const [lockerHatFinaleStage, setLockerHatFinaleStage] = useState<LockerHatFinaleStage>(() =>
    state.phase === 'locker' && state.lockerHatRevealed ? 'ready' : 'idle',
  )
  const [lockerIntroSkipRequested, setLockerIntroSkipRequested] = useState(false)
  const lockerIntroSkipRequestedRef = useRef(false)
  /**
   * The cue the locker camera last reported settled at; it only counts while the camera
   * is still on that cue (`lockerCameraSettledAt` below).
   *
   * The camera reports "settled" once per cue, on the frame it arrives. The intro and
   * the hat finale used to act on that report only if their own stage had already
   * advanced — so when the frame that settled the camera came BEFORE the stage did
   * (a skip requested while the locker GLB was still decoding, on a machine drawing
   * one frame a second), the report was ignored and nothing ever completed the intro:
   * the cinematic overlay stayed up over a camera that was already on the watch.
   * Remembering the settled cue lets the stage machines complete from either order.
   */
  const [settledLockerCue, setSettledLockerCue] = useState<LockerCameraCue | null>(null)
  const airbusSceneReady = airbusLoadState.status === 'ready' || airbusLoadState.status === 'accessible-fallback'
  const lockerIntroActive = lockerIntroStage !== 'idle'
  const lockerHatFinaleActive = state.phase === 'locker' && state.lockerHatRevealed && lockerHatFinaleStage !== 'ready'
  const captainHatCelebrationActive = state.phase === 'locker' && state.lockerHatRevealed && !lockerIntroActive && lockerHatFinaleStage === 'ready'
  const lockerIntroErrorVisible = lockerIntroStage === 'waiting-for-locker' && lockerLoadState.status === 'error'
  const lockerSceneReady = skipPrototypeScene || lockerLoadState.status === 'ready' || lockerLoadState.status === 'accessible-fallback'
  const cockpitOrientationDecision = deriveCockpitOrientationDecision({
    phase: state.phase,
    seen: state.cockpitOrientationSeen,
    sceneReady: state.phase === 'dc9'
      ? dc9LoadState.status === 'ready'
      : state.phase === 'airbus' && airbusLoadState.status === 'ready',
    loaderVisible: state.phase === 'dc9'
      ? showDc9Loader
      : state.phase === 'airbus' && showAirbusLoader,
    reducedMotion,
    accessibleFallback: skipPrototypeScene || (
      state.phase === 'dc9'
        ? dc9LoadState.status === 'accessible-fallback'
        : state.phase === 'airbus' && airbusLoadState.status === 'accessible-fallback'
    ),
  })
  const activeCockpitOrientation = cockpitOrientationDecision.active
  const cockpitOrientationActive = activeCockpitOrientation !== null
  const completeCockpitOrientation = useCallback((cockpit: CockpitOrientationId) => {
    dispatch({ type: 'COMPLETE_COCKPIT_ORIENTATION', cockpit })
  }, [dispatch])
  useEffect(() => {
    if (!cockpitOrientationDecision.completeImmediately) return
    completeCockpitOrientation(cockpitOrientationDecision.completeImmediately)
  }, [cockpitOrientationDecision.completeImmediately, completeCockpitOrientation])
  const lockerInteractionEnabled = state.phase === 'locker' && state.lockerIntroCompleted && !lockerIntroActive && !captainHatCelebrationActive && !lockerHatFinaleActive
  const availableLockerMemories = lockerFlow.memoryIds.filter((memoryId) => isLockerMemoryAvailable(state, memoryId))
  const viewerResetReady = !cockpitOrientationActive && !lockerIntroActive && !lockerHatFinaleActive && (state.phase !== 'airbus' || airbusSceneReady)
  const saveAirbusCheckpoint = useCallback((
    checkpoint: StormLineCheckpoint,
    attempts: Record<StormLineCheckpoint, number>,
  ) => {
    dispatch({ type: 'SAVE_AIRBUS_STORM_CHECKPOINT', checkpoint, attempts })
  }, [dispatch])
  const completeAirbusStormLine = useCallback((
    traits: StormLineTrait[],
  ) => {
    dispatch({ type: 'COMPLETE_AIRBUS_STORM_LINE', traits })
  }, [dispatch])
  const saveAirbusEngineOutCheckpoint = useCallback((
    checkpoint: EngineOutCheckpoint,
    attempts: Record<EngineOutCheckpoint, number>,
  ) => {
    dispatch({ type: 'SAVE_AIRBUS_ENGINE_OUT_CHECKPOINT', checkpoint, attempts })
  }, [dispatch])
  const completeAirbusEngineOut = useCallback((
    traits: EngineOutTrait[],
  ) => {
    dispatch({ type: 'COMPLETE_AIRBUS_ENGINE_OUT', traits })
  }, [dispatch])
  const activeAirbusScenario = state.phase === 'airbus' && !cockpitOrientationActive
    ? state.airbusSimulator.location === 'stormLine' &&
        state.airbusSimulator.stormLine.status === 'in_progress'
      ? 'stormLine'
      : state.airbusSimulator.location === 'engineOut' &&
          state.airbusSimulator.engineOut.status === 'in_progress'
        ? 'engineOut'
        : null
    : null
  const derivedAirbusWorkloadTask = activeAirbusScenario === 'stormLine'
    ? deriveAirbusWorkloadTask('stormLine', state.airbusSimulator.stormLine.checkpoint)
    : activeAirbusScenario === 'engineOut'
      ? deriveAirbusWorkloadTask('engineOut', state.airbusSimulator.engineOut.checkpoint)
      : null
  const airbusActiveWorkloadTask: AirbusWorkloadTaskId | null =
    derivedAirbusWorkloadTask
    && !state.airbusSimulator.workload.completedTasks.includes(derivedAirbusWorkloadTask)
      ? derivedAirbusWorkloadTask
      : null
  const applyAirbusWorkloadAction = useCallback((action: AirbusWorkloadAction) => {
    dispatch({ type: 'APPLY_AIRBUS_WORKLOAD_ACTION', action })
  }, [dispatch])
  const airbusSimulator = useAirbusSimulator({
    activeScenario: activeAirbusScenario,
    stormLine: {
      checkpoint: state.airbusSimulator.stormLine.checkpoint,
      attempts: state.airbusSimulator.stormLine.attempts,
    },
    engineOut: {
      checkpoint: state.airbusSimulator.engineOut.checkpoint,
      attempts: state.airbusSimulator.engineOut.attempts,
    },
    completedWorkloadTasks: state.airbusSimulator.workload.completedTasks,
    reducedMotion,
    onStormCheckpoint: saveAirbusCheckpoint,
    onStormComplete: completeAirbusStormLine,
    onEngineOutCheckpoint: saveAirbusEngineOutCheckpoint,
    onEngineOutComplete: completeAirbusEngineOut,
  })
  useEffect(() => {
    if (state.phase !== 'airbus' || state.airbusSimulator.cameraPhase !== 'transitioning') return
    const timeout = window.setTimeout(
      () => dispatch({ type: 'START_AIRBUS_STORM_LINE' }),
      reducedMotion ? 0 : AIRBUS_STORM_TRANSITION_MS,
    )
    return () => window.clearTimeout(timeout)
  }, [dispatch, reducedMotion, state.airbusSimulator.cameraPhase, state.phase])
  const beginDc9Entry = useCallback(() => setDc9EntryStage((stage) => stage === 'idle' ? 'fade-out' : stage), [setDc9EntryStage])
  const finishDc9Entry = useCallback(() => setDc9EntryStage('idle'), [setDc9EntryStage])

  useEffect(() => {
    if (state.phase !== 'briefing' || skipPrototypeScene) return
    void import('./scenes/cockpitModelLoader')
      .then(({ preloadDc9Cockpit, preloadDc9MemphisEnvironment }) => Promise.all([
        preloadDc9Cockpit(),
        // The airport is outside the windows from the first DC-9 stage, so it is
        // part of the chapter's opening wait, not something that arrives later.
        preloadDc9MemphisEnvironment().catch(() => undefined),
      ]))
      .catch(() => undefined)
  }, [skipPrototypeScene, state.phase])

  useEffect(() => {
    if (state.phase === 'mars' && state.marsUnlocked) dispatch({ type: 'RETURN_TO_REWARD' })
  }, [dispatch, state.marsUnlocked, state.phase])

  useEffect(() => {
    if (dc9EntryStage !== 'fade-out') return
    const timeout = window.setTimeout(() => {
      dispatch({ type: 'START' })
      setDc9EntryStage('waiting-for-cockpit')
    }, reducedMotion ? 20 : 900)
    return () => window.clearTimeout(timeout)
  }, [dc9EntryStage, dispatch, reducedMotion])

  useEffect(() => {
    if (dc9EntryStage !== 'waiting-for-cockpit') return
    const cockpitSettled = skipPrototypeScene || dc9LoadState.status === 'ready' || dc9LoadState.status === 'error' || dc9LoadState.status === 'accessible-fallback'
    if (!cockpitSettled) return
    const timeout = window.setTimeout(() => setDc9EntryStage('fade-in'), 0)
    return () => window.clearTimeout(timeout)
  }, [dc9EntryStage, dc9LoadState.status, skipPrototypeScene])

  useEffect(() => {
    if (state.phase !== 'locker' || lockerIntroActive || state.lockerHatRevealed) return
    const nextMemory: LockerMemoryId | null = state.lockerCompleted.includes('chargingBull')
      ? 'wings'
      : state.lockerCompleted.includes('baseball')
        ? 'chargingBull'
        : state.lockerCompleted.includes('watch')
          ? 'baseball'
          : null
    if (!nextMemory || nextMemory === lastAutoFocusedLockerMemory) return
    const focusTimeout = window.setTimeout(() => {
      setLastAutoFocusedLockerMemory(nextMemory)
      setSelectedLockerMemory(null)
      setLockerCameraImmediate(reducedMotion)
      setLockerCameraCue(nextMemory === 'wings' ? 'wings-focus' : nextMemory === 'baseball' ? 'baseball-focus' : 'bull-focus')
      if (skipPrototypeScene || lockerLoadState.status === 'accessible-fallback') {
        setSelectedLockerMemory(nextMemory)
        setPendingLockerMemoryFocus(null)
      } else {
        setPendingLockerMemoryFocus(nextMemory)
      }
    }, 0)
    return () => window.clearTimeout(focusTimeout)
  }, [lastAutoFocusedLockerMemory, lockerIntroActive, lockerLoadState.status, reducedMotion, skipPrototypeScene, state.lockerCompleted, state.lockerHatRevealed, state.phase])

  useEffect(() => {
    if (!pendingLockerMemoryFocus || (!skipPrototypeScene && lockerLoadState.status !== 'accessible-fallback')) return
    const fallbackTimeout = window.setTimeout(() => {
      setSelectedLockerMemory(pendingLockerMemoryFocus)
      setPendingLockerMemoryFocus(null)
    }, 0)
    return () => window.clearTimeout(fallbackTimeout)
  }, [lockerLoadState.status, pendingLockerMemoryFocus, skipPrototypeScene])

  useEffect(() => {
    if (state.phase !== 'locker' || !state.lockerHatRevealed || lockerHatFinaleStage !== 'idle') return
    if (skipPrototypeScene || lockerLoadState.status === 'accessible-fallback') {
      const timeout = window.setTimeout(() => setLockerHatFinaleStage('ready'), 0)
      return () => window.clearTimeout(timeout)
    }
    const timeout = window.setTimeout(() => {
      setSelectedLockerMemory(null)
      setPendingLockerMemoryFocus(null)
      setLockerCameraImmediate(reducedMotion)
      setLockerCameraCue('hat-focus')
      setLockerHatFinaleStage('moving')
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [lockerHatFinaleStage, lockerLoadState.status, reducedMotion, skipPrototypeScene, state.lockerHatRevealed, state.phase])

  useEffect(() => {
    if (lockerHatFinaleStage !== 'holding') return
    const timeout = window.setTimeout(() => setLockerHatFinaleStage('ready'), LOCKER_HAT_HOLD_MS)
    return () => window.clearTimeout(timeout)
  }, [lockerHatFinaleStage])

  // A settle report only counts for the cue the camera is currently on.
  const lockerCameraSettledAt = settledLockerCue === lockerCameraCue ? settledLockerCue : null

  // The stage machines complete whichever arrives second: the stage or the settle.
  useEffect(() => {
    if (lockerIntroStage !== 'focus-watch' || lockerCameraSettledAt !== 'watch-focus') return
    const timeout = window.setTimeout(() => {
      if (!state.lockerIntroCompleted) dispatch({ type: 'COMPLETE_LOCKER_INTRO' })
      setLockerIntroStage('idle')
      setLockerIntroSkipRequested(false)
      lockerIntroSkipRequestedRef.current = false
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [dispatch, lockerCameraSettledAt, lockerIntroStage, state.lockerIntroCompleted])

  useEffect(() => {
    if (lockerHatFinaleStage !== 'moving' || lockerCameraSettledAt !== 'hat-focus') return
    const timeout = window.setTimeout(() => setLockerHatFinaleStage('holding'), 0)
    return () => window.clearTimeout(timeout)
  }, [lockerCameraSettledAt, lockerHatFinaleStage])

  useEffect(() => {
    loaderStartedAtRef.current = performance.now()
    dc9LoaderStartedAtRef.current = performance.now()
  }, [])

  useEffect(() => {
    if (airbusLoadState.status !== 'ready') return
    const minimumRemaining = Math.max(0, CHAPTER_LOADER_MINIMUM_MS - (performance.now() - loaderStartedAtRef.current))
    const fadeTimeout = window.setTimeout(() => setAirbusLoaderFading(true), minimumRemaining)
    const hideTimeout = window.setTimeout(() => setShowAirbusLoader(false), minimumRemaining + (reducedMotion ? 0 : 250))
    return () => {
      window.clearTimeout(fadeTimeout)
      window.clearTimeout(hideTimeout)
    }
  }, [airbusLoadState.status, reducedMotion])

  // The DC-9 loading page owns the wait for the 36 MiB cockpit. On an error it steps aside
  // immediately so the chapter's own retry/fallback panel is the single place to recover.
  // It also holds for the Memphis environment while that is still in flight, so the chapter
  // never opens on empty windows and then has the airport appear a beat later. A 'loading'
  // status always resolves to ready or error, so this can defer the page but never strand it
  // — and the hold applies only when the cockpit itself succeeded, because a cockpit error
  // must still step the page aside at once rather than wait behind a second download.
  useEffect(() => {
    if (dc9LoadState.status !== 'ready' && dc9LoadState.status !== 'error') return
    if (dc9LoadState.status === 'ready' && dc9MemphisLoadState.status === 'loading') return
    const minimumRemaining = dc9LoadState.status === 'error'
      ? 0
      : Math.max(0, CHAPTER_LOADER_MINIMUM_MS - (performance.now() - dc9LoaderStartedAtRef.current))
    const fadeTimeout = window.setTimeout(() => setDc9LoaderFading(true), minimumRemaining)
    const hideTimeout = window.setTimeout(
      () => setShowDc9Loader(false),
      minimumRemaining + (reducedMotion ? 0 : CHAPTER_LOADER_FADE_MS),
    )
    return () => {
      window.clearTimeout(fadeTimeout)
      window.clearTimeout(hideTimeout)
    }
  }, [dc9LoadState.status, dc9MemphisLoadState.status, reducedMotion])

  useEffect(() => {
    if (lockerIntroStage === 'idle' || lockerIntroStage === 'waiting-for-locker' || lockerIntroStage === 'focus-watch') return
    const timings = reducedMotion ? REDUCED_LOCKER_INTRO_TIMINGS : LOCKER_INTRO_TIMINGS
    let firstFrame = 0
    let secondFrame = 0
    let timeout = 0

    if (lockerIntroStage === 'arming') {
      firstFrame = requestAnimationFrame(() => {
        secondFrame = requestAnimationFrame(() => setLockerIntroStage('fade-to-black'))
      })
    } else {
      const advance = () => {
        switch (lockerIntroStage) {
          case 'fade-to-black':
            if (state.phase === 'dc9') dispatch({ type: 'CLAIM_CAPTAINS_KEY' })
            setLockerIntroStage('black-pause')
            break
          case 'black-pause':
            setLockerIntroStage(lockerIntroSkipRequestedRef.current ? 'waiting-for-locker' : 'title-in')
            break
          case 'title-in':
            setLockerIntroStage('title-hold')
            break
          case 'title-hold':
            setLockerIntroStage('title-out')
            break
          case 'title-out':
            setLockerIntroStage('waiting-for-locker')
            break
          case 'reveal-locker':
            setLockerIntroStage('wide-hold')
            break
          case 'wide-hold':
            setLockerCameraCue('watch-focus')
            setLockerIntroStage('focus-watch')
            break
          default:
            break
        }
      }
      const duration = {
        'fade-to-black': timings.fadeToBlack,
        'black-pause': timings.blackPause,
        'title-in': timings.titleIn,
        'title-hold': timings.titleHold,
        'title-out': timings.titleOut,
        'reveal-locker': timings.revealLocker,
        'wide-hold': timings.wideHold,
      }[lockerIntroStage]
      timeout = window.setTimeout(advance, duration)
    }

    return () => {
      cancelAnimationFrame(firstFrame)
      cancelAnimationFrame(secondFrame)
      window.clearTimeout(timeout)
    }
  }, [dispatch, lockerIntroStage, reducedMotion, state.phase])

  useEffect(() => {
    if (lockerIntroStage !== 'waiting-for-locker' || !lockerSceneReady) return
    const timeout = window.setTimeout(() => {
      if (lockerIntroSkipRequested) {
        setLockerCameraCue('watch-focus')
        setLockerIntroStage('focus-watch')
        return
      }
      setLockerIntroStage('reveal-locker')
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [lockerIntroSkipRequested, lockerIntroStage, lockerSceneReady])

  useEffect(() => {
    const accessibleLockerScene = skipPrototypeScene || lockerLoadState.status === 'accessible-fallback'
    if (lockerIntroStage !== 'focus-watch' || !accessibleLockerScene) return
    const timeout = window.setTimeout(() => {
      if (!state.lockerIntroCompleted) dispatch({ type: 'COMPLETE_LOCKER_INTRO' })
      setLockerIntroStage('idle')
      setLockerIntroSkipRequested(false)
      lockerIntroSkipRequestedRef.current = false
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [dispatch, lockerIntroStage, lockerLoadState.status, skipPrototypeScene, state.lockerIntroCompleted])

  const beginAirbusLoading = useCallback(() => {
    loaderStartedAtRef.current = performance.now()
    setAirbusLoaderFading(false)
    setShowAirbusLoader(true)
    setAirbusLoadState({ status: 'loading', loadedBytes: 0 })
  }, [setAirbusLoaderFading, setAirbusLoadState, setShowAirbusLoader])
  const updateAirbusHotspots = useCallback((positions: AirbusHotspotScreenPositions) => {
    setAirbusHotspots((current) => {
      if (Object.keys(positions).length === 0 && Object.keys(current).length > 0) return current
      return positions
    })
  }, [setAirbusHotspots])
  const activeSelectedAirbusCard = state.phase === 'airbus' && !cockpitOrientationActive ? selectedAirbusCard : null
  const placeSelectedAirbusCard = useCallback((control: AirbusControl) => {
    if (!activeSelectedAirbusCard || cockpitOrientationActive) return
    dispatch({ type: 'ASSIGN_AIRBUS_CARD', control, card: activeSelectedAirbusCard })
    setSelectedAirbusCard(null)
  }, [activeSelectedAirbusCard, cockpitOrientationActive, dispatch, setSelectedAirbusCard])

  const beginLockerIntro = useCallback(() => {
    setHelpOpen(false)
    setSelectedLockerMemory(null)
    setPendingLockerMemoryFocus(null)
    setLastAutoFocusedLockerMemory(null)
    setLockerIntroSkipRequested(false)
    lockerIntroSkipRequestedRef.current = false
    setLockerCameraCue('entry-wide')
    setLockerCameraImmediate(reducedMotion)
    setLockerIntroStage('arming')
  }, [
    reducedMotion,
    setHelpOpen,
    setLastAutoFocusedLockerMemory,
    setLockerCameraCue,
    setLockerCameraImmediate,
    setLockerIntroSkipRequested,
    setLockerIntroStage,
    setPendingLockerMemoryFocus,
    setSelectedLockerMemory,
  ])

  const skipLockerIntro = useCallback(() => {
    setSelectedLockerMemory(null)
    setLockerIntroSkipRequested(true)
    lockerIntroSkipRequestedRef.current = true
    setLockerCameraImmediate(true)
    setLockerCameraCue('watch-focus')
    if (state.phase === 'dc9' && (lockerIntroStage === 'arming' || lockerIntroStage === 'fade-to-black')) return
    setLockerIntroStage(state.phase === 'locker' && lockerSceneReady ? 'focus-watch' : 'waiting-for-locker')
  }, [
    lockerIntroStage,
    lockerSceneReady,
    setLockerCameraCue,
    setLockerCameraImmediate,
    setLockerIntroSkipRequested,
    setLockerIntroStage,
    setSelectedLockerMemory,
    state.phase,
  ])

  const continueToAirbus = useCallback(() => {
    dispatch({ type: 'CLAIM_CAPTAIN_HAT' })
    dispatch({ type: 'CONTINUE_FROM_LOCKER_TO_AIRBUS' })
    beginAirbusLoading()
  }, [beginAirbusLoading, dispatch])

  const requestRewardFullscreen = useCallback(() => {
    // Request fullscreen while the player's reward click still has activation. It never
    // throws; an iPhone browser simply stays as it is and the viewport-sized cinema works.
    if (!inPageFullscreen(document)) void requestPageFullscreen(shellRef.current, document)
  }, [])

  const continueToReward = useCallback(() => {
    requestRewardFullscreen()
    dispatch({ type: 'CONTINUE_FROM_AIRBUS_TO_REWARD' })
  }, [dispatch, requestRewardFullscreen])

  const claimCaptainsKey = useCallback(() => {
    if (lockerIntroStage !== 'idle') return
    beginLockerIntro()
  }, [beginLockerIntro, lockerIntroStage])

  const applyDc9ControlCheck = useCallback((controls: Dc9ControlState) => {
    if (state.phase !== 'dc9' || state.dc9.stage !== 'controlCheck') return
    dispatch({ type: 'APPLY_DC9_CONTROL_CHECK', controls })
  }, [dispatch, state.dc9.stage, state.phase])

  const dc9DepartureActive = state.phase === 'dc9' && state.dc9.stage === 'memphisDeparture'

  const retryDc9MemphisEnvironment = useCallback(() => {
    setDc9MemphisRetryToken((token) => token + 1)
  }, [setDc9MemphisRetryToken])
  const handleDc9MemphisLoadState = useCallback((loadState: Dc9MemphisLoadState) => {
    setDc9MemphisLoadState(loadState)
  }, [setDc9MemphisLoadState])
  // Reported for the whole chapter, because the environment is now loaded for the whole
  // chapter; the departure panel is still the one place that offers the retry.
  const dc9ChapterLoadState = state.phase === 'dc9'
    ? attachDc9MemphisEnvironmentState(
        dc9LoadState,
        dc9MemphisLoadState,
        retryDc9MemphisEnvironment,
      )
    : dc9LoadState

  const dc9FlightControls = useDc9FlightControls({
    active: state.phase === 'dc9' && !cockpitOrientationActive && (state.dc9.stage === 'controlCheck' || state.dc9.stage === 'memphisDeparture'),
    completed: state.dc9.controlCheck,
    reducedMotion,
    onReached: applyDc9ControlCheck,
  })

  const dc9MemphisDeparture = useDc9MemphisDeparture({
    active: dc9DepartureActive,
    progress: state.dc9.departure,
    controlsRef: dc9FlightControls.controlsRef,
    reducedMotion,
    resetControls: dc9FlightControls.resetControls,
    onCheckpoint: (checkpoint) => dispatch({ type: 'SAVE_DC9_DEPARTURE_CHECKPOINT', checkpoint }),
    onMistake: (beat) => dispatch({ type: 'RECORD_DC9_DEPARTURE_MISTAKE', beat }),
    onRestore: () => dispatch({ type: 'RESTORE_DC9_DEPARTURE_CHECKPOINT' }),
    onComplete: () => dispatch({ type: 'COMPLETE_DC9_MEMPHIS_DEPARTURE' }),
  })

  const handleDc9Interaction = useCallback((gameId: string) => {
    if (cockpitOrientationActive) return
    const instrument = dc9InstrumentIdFromGameId(gameId)
    if (instrument) {
      dispatch({ type: 'IDENTIFY_DC9_INSTRUMENT', instrument })
      return
    }
    if (gameId === 'dc9.key.open') {
      dispatch({ type: 'OPEN_CAPTAINS_KEY' })
      return
    }
    if (gameId.startsWith('dc9.route.')) {
      dispatch({ type: 'OPEN_DC9_ROUTE_RECORD' })
      return
    }
    const controlId = dc9LegacyFlow.secureControlIds.find((id) => `dc9.secure.${id}` === gameId)
    if (controlId) dispatch({ type: 'ACTIVATE_DC9_CONTROL', controlId })
  }, [cockpitOrientationActive, dispatch])

  const handleLockerCameraSettled = useCallback((cue: LockerCameraCue) => {
    setSettledLockerCue(cue)
    if (cue === 'watch-focus' && lockerIntroStage === 'focus-watch') {
      if (!state.lockerIntroCompleted) dispatch({ type: 'COMPLETE_LOCKER_INTRO' })
      setLockerIntroStage('idle')
      setLockerIntroSkipRequested(false)
      lockerIntroSkipRequestedRef.current = false
      return
    }
    if (cue === 'hat-focus' && lockerHatFinaleStage === 'moving') {
      setLockerHatFinaleStage('holding')
      return
    }
    const settledMemory = cue === 'baseball-focus' ? 'baseball' : cue === 'bull-focus' ? 'chargingBull' : cue === 'wings-focus' ? 'wings' : null
    if (!settledMemory || pendingLockerMemoryFocus !== settledMemory) return
    setSelectedLockerMemory(settledMemory)
    setPendingLockerMemoryFocus(null)
  }, [
    dispatch,
    lockerHatFinaleStage,
    lockerIntroStage,
    pendingLockerMemoryFocus,
    setLockerHatFinaleStage,
    setLockerIntroSkipRequested,
    setLockerIntroStage,
    setPendingLockerMemoryFocus,
    setSelectedLockerMemory,
    setSettledLockerCue,
    state.lockerIntroCompleted,
  ])

  const restart = () => {
    const confirmed = window.confirm(`Restart ${gameCopy.title} and clear saved progress?`)
    if (!confirmed) return
    onTributeReset()
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    // Start the replay from a fresh page whenever the save is really gone. An in-place
    // reset keeps every chapter's GPU textures and the model cache alive in one WebGL
    // context (DC-9, Memphis, locker and Airbus together need roughly 660 MiB of
    // decoded textures). On iPhone that can lose the context, and the replayed DC-9
    // came up black. A reload frees it all and lands on the same Begin page. When
    // storage refuses the clear, a reload would resurrect the old progress, so fall
    // back to the in-memory reset below.
    if (clearGameState()) {
      // The page keeps running until the reload lands, and the auto-save writes every
      // state change. Reset first, so a late simulator tick (Restart is reachable
      // mid-flight) can only save a fresh game, never the progress just cleared.
      dispatch({ type: 'RESET' })
      window.location.reload()
      return
    }
    beginAirbusLoading()
    dc9LoaderStartedAtRef.current = performance.now()
    setDc9LoaderFading(false)
    setShowDc9Loader(true)
    setDc9LoadState({ status: 'idle' })
    setAirbusHotspots({})
    setSelectedAirbusCard(null)
    setSelectedLockerMemory(null)
    setPendingLockerMemoryFocus(null)
    setLastAutoFocusedLockerMemory(null)
    setLockerLoadState({ status: 'idle' })
    setLockerIntroStage('idle')
    setLockerCameraCue('watch-focus')
    setLockerCameraImmediate(false)
    setLockerHatFinaleStage('idle')
    setLockerIntroSkipRequested(false)
    lockerIntroSkipRequestedRef.current = false
    dispatch({ type: 'RESET' })
  }

  const closeHelp = useCallback(() => {
    setHelpOpen(false)
    requestAnimationFrame(() => helpTriggerRef.current?.focus())
  }, [setHelpOpen])

  // The reward film starts on its own about 20 s after the player's last Engine-Out tap,
  // too late for an iPhone to count that tap, so it was muted. The player's taps in the
  // Airbus and reward chapters bless the film element for sound (see mediaUnlock).
  // touchend, not touchstart: iOS grants media permission on the end of a touch.
  useEffect(() => {
    if (state.phase !== 'airbus' && state.phase !== 'reward') return
    const bless = () => blessMediaForSound()
    window.addEventListener('touchend', bless, { capture: true, passive: true })
    window.addEventListener('click', bless, { capture: true })
    window.addEventListener('keydown', bless, { capture: true })
    return () => {
      window.removeEventListener('touchend', bless, { capture: true })
      window.removeEventListener('click', bless, { capture: true })
      window.removeEventListener('keydown', bless, { capture: true })
    }
  }, [state.phase])

  const toggleFullscreen = useCallback(async () => {
    // iPhone browsers cannot put a web page fullscreen; explain the Home Screen route instead
    // of silently doing nothing.
    if (!inPageFullscreen(document) && !pageFullscreenAvailable(shellRef.current, document)) {
      setHomeScreenHelpOpen(true)
      return
    }
    await togglePageFullscreen(shellRef.current, document)
  }, [setHomeScreenHelpOpen])

  const closeHomeScreenHelp = useCallback(() => {
    setHomeScreenHelpOpen(false)
    requestAnimationFrame(() => fullscreenButtonRef.current?.focus())
  }, [setHomeScreenHelpOpen])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return
      if (event.key === 'Escape' && lockerIntroActive) {
        event.preventDefault()
        skipLockerIntro()
      } else if (event.key === 'Escape' && helpOpen) {
        event.preventDefault()
        closeHelp()
      } else if (event.key.toLowerCase() === 'f') {
        event.preventDefault()
        void toggleFullscreen()
      } else if (event.key.toLowerCase() === 'r' && viewerResetReady) {
        event.preventDefault()
        setCameraResetRevision((revision) => revision + 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeHelp, helpOpen, lockerIntroActive, skipLockerIntro, toggleFullscreen, viewerResetReady])

  if (state.phase === 'briefing') {
    return (
      <main className="briefing-shell" tabIndex={-1}>
        <GameIntro reducedMotion={reducedMotion} onComplete={beginDc9Entry} />
        {dc9EntryStage !== 'idle' && <Dc9EntryTransition stage={dc9EntryStage} reducedMotion={reducedMotion} onFadeInComplete={finishDc9Entry} />}
      </main>
    )
  }

  if (state.phase === 'reward' || state.phase === 'mars') {
    return (
      <main ref={shellRef} className="game-shell reward-shell" tabIndex={-1}>
        <Suspense fallback={<div className="reward-module-loading" role="status">Preparing the final reward…</div>}>
          <RewardExperience
            onOpenArcade={onOpenArcade}
            initialComplete={resumeTribute}
            onReplay={onTributeReset}
            onRestart={restart}
            onComplete={state.rewardUnlocked && PUZZLE_IDS.every(id => state.completedPuzzles.includes(id)) ? onJourneyComplete : undefined}
          />
        </Suspense>
      </main>
    )
  }

  if (state.phase === 'airbus' && state.completedPuzzles.includes('airbus')) {
    return (
      <main ref={shellRef} className="game-shell" tabIndex={-1}>
        <AirbusCompletionCelebration
          reducedMotion={reducedMotion}
          forceAccessible={skipPrototypeScene}
          traits={state.airbusSimulator.engineOut.bestTraits}
          onContinue={continueToReward}
          onPrepareReward={requestRewardFullscreen}
        />
      </main>
    )
  }

  return (
    <main
      ref={shellRef}
      tabIndex={-1}
      data-locker-hat-finale-stage={state.phase === 'locker' ? lockerHatFinaleStage : undefined}
      data-airbus-camera-phase={state.phase === 'airbus' ? state.airbusSimulator.cameraPhase : undefined}
      data-cockpit-controls={state.phase === 'dc9' && ['controlCheck', 'instrumentScan', 'memphisDeparture', 'shutdown'].includes(state.dc9.stage)
        ? `dc9-${state.dc9.stage}`
        : state.phase === 'airbus' && state.airbusSimulator.familiarization === 'unseen'
          ? 'airbus-qualification'
          : state.phase === 'airbus' && activeAirbusScenario ? 'airbus-flight' : undefined}
      className={`game-shell${state.phase === 'airbus' ? ' airbus-shell' : ''}${activeAirbusScenario ? ' airbus-simulator-active' : ''}${state.phase === 'locker' ? ' locker-shell' : ''}${state.phase === 'dc9' ? ' captain-shell' : ''}`}
    >
      {skipPrototypeScene || (state.phase === 'airbus' && airbusLoadState.status === 'accessible-fallback') || (state.phase === 'locker' && lockerLoadState.status === 'accessible-fallback') || (state.phase === 'dc9' && dc9LoadState.status === 'accessible-fallback') ? (
        state.phase === 'locker'
          ? <div className="scene scene--accessible scene--locker-accessible" aria-label="Static accessible captain's locker view"><div className="locker-accessible-mark">Captain's locker</div></div>
          : state.phase === 'dc9'
            ? <div className="scene scene--accessible scene--dc9-accessible" aria-label="Static accessible DC-9-32 cockpit view"><img src={`${import.meta.env.BASE_URL}images/dc9-game-ready-first-officer.png`} alt="Game-ready DC-9-32 cockpit from the first-officer seat" /></div>
            : <div className="scene scene--accessible" aria-label="Static accessible cockpit view"><img src={`${import.meta.env.BASE_URL}images/a320-game-ready-captain.png`} alt="Game-ready Airbus A320 cockpit from the captain seat" /></div>
      ) : (
        <Suspense fallback={null}>
          <PrototypeScene
            phase={state.phase}
            activeDc9Controls={state.dc9.secureSequence}
            dc9ChapterStage={state.dc9.stage}
            dc9FlightControlsRef={dc9FlightControls.controlsRef}
            dc9MemphisDeparture={dc9MemphisDeparture}
            dc9MemphisRetryToken={dc9MemphisRetryToken}
            dc9IdentifiedInstruments={state.dc9.instrumentScan.identified}
            onDc9YokeDrag={dc9FlightControls.setPointerInput}
            reducedMotion={reducedMotion}
            lockerHatRevealed={state.lockerHatRevealed}
            selectedAirbusCard={activeSelectedAirbusCard}
            activeCockpitOrientation={activeCockpitOrientation}
            airbusCameraPhase={state.airbusSimulator.cameraPhase}
            airbusSimulationFrameRef={airbusSimulator.activeFrameRef}
            airbusInputRef={airbusSimulator.inputRef}
            airbusWorkload={state.airbusSimulator.workload}
            airbusActiveWorkloadTask={airbusActiveWorkloadTask}
            airbusRetryToken={airbusRetryToken}
            lockerRetryToken={lockerRetryToken}
            lockerCameraCue={lockerCameraCue}
            lockerCameraImmediate={lockerCameraImmediate}
            lockerControlsEnabled={lockerInteractionEnabled}
            availableLockerMemories={availableLockerMemories}
            cameraResetRevision={cameraResetRevision}
            onAirbusLoadState={setAirbusLoadState}
            onLockerLoadState={setLockerLoadState}
            onDc9LoadState={setDc9LoadState}
            onDc9MemphisLoadState={handleDc9MemphisLoadState}
            onAirbusHotspotsChange={updateAirbusHotspots}
            onDc9HotspotsChange={setDc9Hotspots}
            onAirbusTarget={placeSelectedAirbusCard}
            onCockpitOrientationComplete={completeCockpitOrientation}
            onAirbusWorkloadAction={applyAirbusWorkloadAction}
            onLockerCameraSettled={handleLockerCameraSettled}
            onDc9Interaction={handleDc9Interaction}
            onLockerMemory={(memoryId) => {
              if (!lockerInteractionEnabled || !availableLockerMemories.includes(memoryId)) return
              setSelectedLockerMemory(memoryId)
            }}
            onLockerHat={() => dispatch({ type: 'CLAIM_CAPTAIN_HAT' })}
          />
        </Suspense>
      )}
      {activeCockpitOrientation && (
        <CockpitOrientation
          cockpit={activeCockpitOrientation}
          onSkip={() => completeCockpitOrientation(activeCockpitOrientation)}
        />
      )}
      {!cockpitOrientationActive && !lockerIntroActive && !captainHatCelebrationActive && !lockerHatFinaleActive && state.phase !== 'dc9' && (
        <Hud
          state={state}
          dispatch={dispatch}
          onRestart={restart}
          airbusSceneReady={skipPrototypeScene || airbusSceneReady}
          airbusHotspots={skipPrototypeScene || airbusLoadState.status === 'accessible-fallback' ? {} : airbusHotspots}
          airbusMeshPickingEnabled={!skipPrototypeScene && airbusLoadState.status !== 'accessible-fallback'}
          selectedAirbusCard={activeSelectedAirbusCard}
          onSelectedAirbusCardChange={setSelectedAirbusCard}
          airbusSimulator={airbusSimulator}
          onAirbusRecenter={() => setCameraResetRevision((revision) => revision + 1)}
          reducedMotion={reducedMotion}
          selectedLockerMemory={selectedLockerMemory}
          onSelectedLockerMemoryChange={setSelectedLockerMemory}
        />
      )}
      {state.phase === 'dc9' && !cockpitOrientationActive && (
        <Suspense fallback={null}>
        <Dc9Chapter
          state={state}
          dispatch={dispatch}
          onRestart={restart}
          loadState={skipPrototypeScene
            ? { status: 'accessible-fallback' }
            : dc9ChapterLoadState}
          hotspots={dc9Hotspots}
          onUseFallback={() => setDc9LoadState({ status: 'accessible-fallback' })}
          reducedMotion={reducedMotion}
          onClaimKey={claimCaptainsKey}
          controls={dc9FlightControls.controls}
          inputMethod={dc9FlightControls.inputMethod}
          onHoldControl={dc9FlightControls.setHoldControl}
          dc9MemphisDeparture={dc9MemphisDeparture}
        />
        </Suspense>
      )}
      {state.phase === 'dc9' && !skipPrototypeScene && showDc9Loader && dc9LoadState.status !== 'accessible-fallback' && (
        <Dc9Loader state={dc9LoadState} environment={dc9MemphisLoadState} fading={dc9LoaderFading} />
      )}
      {state.phase === 'airbus' && !skipPrototypeScene && showAirbusLoader && airbusLoadState.status !== 'accessible-fallback' && (
        <AirbusLoader
          state={airbusLoadState}
          fading={airbusLoaderFading}
          onRetry={() => { beginAirbusLoading(); setAirbusRetryToken((token) => token + 1) }}
          onFallback={() => setAirbusLoadState({ status: 'accessible-fallback', loadedBytes: airbusLoadState.loadedBytes, totalBytes: airbusLoadState.totalBytes })}
        />
      )}
      {state.phase === 'locker' && lockerLoadState.status === 'error' && (!lockerIntroActive || lockerIntroStage === 'waiting-for-locker') && (
        <section className="locker-load-error" role="alert" aria-labelledby="locker-load-error-title">
          <h2 id="locker-load-error-title">The 3D locker could not be opened.</h2>
          <p>Your memory progress is safe.</p>
          <button type="button" className="primary-button" onClick={() => setLockerRetryToken((token) => token + 1)}>Retry 3D</button>
          <button type="button" className="secondary-button" onClick={() => setLockerLoadState({ status: 'accessible-fallback' })}>Continue with accessible controls</button>
        </section>
      )}
      {!lockerIntroActive && !captainHatCelebrationActive && !lockerHatFinaleActive && (
        <div className="scene-tools">
          {state.phase === 'locker' && state.lockerIntroCompleted && (
            <button type="button" className="scene-tool-button" aria-label="Replay locker intro" onClick={beginLockerIntro}>↻</button>
          )}
          <button ref={helpTriggerRef} type="button" className="scene-tool-button" aria-label="Open viewer help" aria-expanded={helpOpen} onClick={() => setHelpOpen((open) => !open)}>?</button>
          {!openedFromHomeScreen && (
            <button ref={fullscreenButtonRef} type="button" className="scene-tool-button" aria-label="Toggle fullscreen" onClick={() => void toggleFullscreen()}>⛶</button>
          )}
        </div>
      )}
      {homeScreenHelpOpen && <HomeScreenHelp onClose={closeHomeScreenHelp} />}
      {!lockerIntroActive && !captainHatCelebrationActive && !lockerHatFinaleActive && helpOpen && <button type="button" className="scene-help-dismiss" onClick={closeHelp} aria-label="Dismiss viewer help" tabIndex={-1} />}
      {!lockerIntroActive && !captainHatCelebrationActive && !lockerHatFinaleActive && <SceneHelp phase={state.phase} open={helpOpen} onClose={closeHelp} />}
      {captainHatCelebrationActive && (
        <CaptainHatCelebration reducedMotion={reducedMotion} onContinue={continueToAirbus} />
      )}
      {lockerIntroActive && !lockerIntroErrorVisible && (
        <LockerTransition
          stage={lockerIntroStage}
          text={lockerFlow.introText}
          reducedMotion={reducedMotion}
          onSkip={skipLockerIntro}
        />
      )}
      {dc9EntryStage !== 'idle' && <Dc9EntryTransition stage={dc9EntryStage} reducedMotion={reducedMotion} onFadeInComplete={finishDc9Entry} />}
    </main>
  )
}
