import type { Difficulty } from '../game/types'

type PlayFunSdkLike = {
  init?: () => Promise<void> | void
  addPoints?: (points: number) => Promise<void> | void
  endGame?: (payload: {
    score: number
    difficulty: Difficulty
    elapsedSeconds: number
    mistakes: number
    hintsUsed: number
  }) => Promise<void> | void
}

declare global {
  interface Window {
    PlayFunSDK?: PlayFunSdkLike
  }
}

type EndGamePayload = {
  score: number
  difficulty: Difficulty
  elapsedSeconds: number
  mistakes: number
  hintsUsed: number
}

// Bug #6 fix: use a promise-based singleton so init retries
// if the SDK wasn't loaded yet on the first call.
let initPromise: Promise<void> | null = null

function getSdk(): PlayFunSdkLike | null {
  if (typeof window === 'undefined') return null
  return window.PlayFunSDK ?? null
}

export async function initPlayFun(): Promise<void> {
  const sdk = getSdk()
  // SDK not on window yet — don't cache, allow retry on next call.
  if (!sdk?.init) return

  if (initPromise) return initPromise

  initPromise = Promise.resolve(sdk.init()).catch(() => {
    // Allow retry if init throws.
    initPromise = null
  })

  return initPromise
}

export async function addPlayFunPoints(points: number): Promise<void> {
  if (points <= 0) return

  await initPlayFun()
  const sdk = getSdk()
  if (!sdk?.addPoints) return

  try {
    await sdk.addPoints(points)
  } catch {
    // Keep app stable when SDK is missing or fails.
  }
}

export async function endPlayFunGame(payload: EndGamePayload): Promise<void> {
  await initPlayFun()
  const sdk = getSdk()
  if (!sdk?.endGame) return

  try {
    await sdk.endGame(payload)
  } catch {
    // Keep app stable when SDK is missing or fails.
  }
}
