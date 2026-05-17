import type { Difficulty, GameSession, StoredGameProgress } from '../game/types'

const SESSION_STORAGE_KEY = 'crypto-sudoku.session'
const PROGRESS_STORAGE_KEY = 'crypto-sudoku.progress'
const allowedDifficulties: Difficulty[] = ['Easy', 'Medium', 'Hard']

const defaultProgress: StoredGameProgress = {
  bestScore: 0,
  lastDifficulty: 'Easy',
  dailyStreak: 0,
  lastPlayedDate: null,
}

function parseJson<T>(raw: string | null): T | null {
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

function isValidDateString(value: unknown): value is string {
  if (typeof value !== 'string') return false
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function toDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

function diffDays(previous: string, next: string): number {
  const prevDate = new Date(`${previous}T00:00:00`)
  const nextDate = new Date(`${next}T00:00:00`)
  const msPerDay = 24 * 60 * 60 * 1000
  return Math.floor((nextDate.getTime() - prevDate.getTime()) / msPerDay)
}

function normalizeProgress(raw: unknown): StoredGameProgress {
  if (!raw || typeof raw !== 'object') return defaultProgress
  const value = raw as Record<string, unknown>

  const bestScore =
    typeof value.bestScore === 'number' && Number.isFinite(value.bestScore) && value.bestScore >= 0
      ? Math.floor(value.bestScore)
      : defaultProgress.bestScore

  const dailyStreak =
    typeof value.dailyStreak === 'number' && Number.isFinite(value.dailyStreak) && value.dailyStreak >= 0
      ? Math.floor(value.dailyStreak)
      : defaultProgress.dailyStreak

  const lastDifficulty = allowedDifficulties.includes(value.lastDifficulty as Difficulty)
    ? (value.lastDifficulty as Difficulty)
    : defaultProgress.lastDifficulty

  const lastPlayedDate = isValidDateString(value.lastPlayedDate) ? value.lastPlayedDate : null

  return {
    bestScore,
    dailyStreak,
    lastDifficulty,
    lastPlayedDate,
  }
}

function saveProgress(progress: StoredGameProgress): void {
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress))
}

export function getSessionFromStorage(): GameSession | null {
  return parseJson<GameSession>(localStorage.getItem(SESSION_STORAGE_KEY))
}

export function saveSessionToStorage(session: GameSession): void {
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
}

export function getGameProgressFromStorage(): StoredGameProgress {
  const raw = parseJson<unknown>(localStorage.getItem(PROGRESS_STORAGE_KEY))
  return normalizeProgress(raw)
}

export function saveLastDifficulty(difficulty: Difficulty): StoredGameProgress {
  const current = getGameProgressFromStorage()
  const next = {
    ...current,
    lastDifficulty: difficulty,
  }
  saveProgress(next)
  return next
}

export function recordCompletedGame(score: number, completedAt = new Date()): StoredGameProgress {
  const current = getGameProgressFromStorage()
  const today = toDateKey(completedAt)
  const previousDate = current.lastPlayedDate

  let nextStreak = 1
  if (previousDate === today) {
    nextStreak = current.dailyStreak
  } else if (previousDate) {
    const days = diffDays(previousDate, today)
    nextStreak = days === 1 ? current.dailyStreak + 1 : 1
  }

  const next: StoredGameProgress = {
    ...current,
    bestScore: Math.max(current.bestScore, Math.max(0, Math.floor(score))),
    dailyStreak: nextStreak,
    lastPlayedDate: today,
  }

  saveProgress(next)
  return next
}
