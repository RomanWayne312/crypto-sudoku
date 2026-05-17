import { createPuzzle } from './generator'
import type { Difficulty, SudokuPuzzle } from './types'

export function getPuzzle(difficulty: Difficulty): SudokuPuzzle {
  return createPuzzle(difficulty)
}
