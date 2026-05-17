import type { Difficulty, ScoreBreakdown } from './types'

const baseByDifficulty: Record<Difficulty, number> = {
  Easy: 1000,
  Medium: 1500,
  Hard: 2200,
}

const targetSecondsByDifficulty: Record<Difficulty, number> = {
  Easy: 11 * 60,
  Medium: 14 * 60,
  Hard: 18 * 60,
}

export function calculateFinalScore(
  difficulty: Difficulty,
  elapsedSeconds: number,
  mistakes: number,
  hintsUsed: number,
): ScoreBreakdown {
  const base = baseByDifficulty[difficulty]
  const target = targetSecondsByDifficulty[difficulty]
  const speedBonus = Math.max(0, Math.floor((target - elapsedSeconds) * 2))
  const mistakePenalty = mistakes * 70
  const hintPenalty = hintsUsed * 120
  const total = Math.max(0, base + speedBonus - mistakePenalty - hintPenalty)

  return {
    base,
    speedBonus,
    mistakePenalty,
    hintPenalty,
    total,
  }
}

export function calculateRunningScore(
  difficulty: Difficulty,
  correctCellsFilled: number,
  mistakes: number,
  hintsUsed: number,
): number {
  const base = baseByDifficulty[difficulty]
  const progressScore = Math.floor((correctCellsFilled / 81) * (base * 0.6))
  const penalties = mistakes * 40 + hintsUsed * 80
  return Math.max(0, progressScore - penalties)
}
