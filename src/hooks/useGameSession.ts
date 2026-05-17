import { useMemo } from 'react'
import { PLACEHOLDER_STATUS_TEXT } from '../game/constants'
import type { GameSession } from '../game/types'
import { getSessionFromStorage, saveSessionToStorage } from '../services/storage'

function createInitialSession(): GameSession {
  return {
    id: `local-${Date.now().toString(36)}`,
    mode: 'local',
    status: 'ready',
  }
}

export function useGameSession() {
  const session = useMemo(() => {
    const cached = getSessionFromStorage()
    if (cached) return cached

    const initial = createInitialSession()
    saveSessionToStorage(initial)
    return initial
  }, [])

  return {
    mode: session.mode,
    sessionId: session.id,
    statusText: PLACEHOLDER_STATUS_TEXT,
  }
}
