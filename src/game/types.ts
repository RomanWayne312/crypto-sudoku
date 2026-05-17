export type GameMode = 'local'

export type GameStatus = 'idle' | 'ready' | 'in-progress' | 'completed'

export type GameSession = {
  id: string
  mode: GameMode
  status: GameStatus
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export type Digit = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9

export type CellValue = Digit | 0

export type SudokuPuzzle = {
  initial: CellValue[]
  solution: Digit[]
}

export type CellPosition = {
  row: number
  col: number
}

export type InputResult = 'correct' | 'incorrect' | 'cleared' | 'ignored'

export type GamePhase = 'ready' | 'playing' | 'won'

export type ScoreBreakdown = {
  base: number
  speedBonus: number
  mistakePenalty: number
  hintPenalty: number
  total: number
}

export type StatusTone = 'neutral' | 'success' | 'error'

export type StoredGameProgress = {
  bestScore: number
  lastDifficulty: Difficulty
  dailyStreak: number
  lastPlayedDate: string | null
}
