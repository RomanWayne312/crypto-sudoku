import { DEFAULT_GRID_SIZE } from './constants'
import type { CellValue, Difficulty, Digit, SudokuPuzzle } from './types'
import { countSolutions, findEmptyCell, isValidPlacement } from './validation'

const CELLS_COUNT = DEFAULT_GRID_SIZE * DEFAULT_GRID_SIZE

const cluesByDifficulty: Record<Difficulty, number> = {
  Easy: 40,
  Medium: 32,
  Hard: 26,
}

function shuffledDigits(): number[] {
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  for (let i = digits.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = digits[i]
    digits[i] = digits[j]
    digits[j] = tmp
  }
  return digits
}

function shuffledIndexes(): number[] {
  const indices = Array.from({ length: CELLS_COUNT }, (_, idx) => idx)
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = indices[i]
    indices[i] = indices[j]
    indices[j] = tmp
  }
  return indices
}

function fillBoard(board: number[]): boolean {
  const emptyIndex = findEmptyCell(board)
  if (emptyIndex === -1) return true

  for (const digit of shuffledDigits()) {
    board[emptyIndex] = digit
    if (!isValidPlacement(board, emptyIndex, digit)) {
      board[emptyIndex] = 0
      continue
    }

    if (fillBoard(board)) return true
    board[emptyIndex] = 0
  }

  return false
}

export function generateCompletedBoard(): Digit[] {
  const board = Array<number>(CELLS_COUNT).fill(0)
  fillBoard(board)
  return board as Digit[]
}

function countClues(board: number[]): number {
  return board.reduce((total, value) => total + (value !== 0 ? 1 : 0), 0)
}

export function removeNumbersForDifficulty(solution: Digit[], difficulty: Difficulty): CellValue[] {
  const targetClues = cluesByDifficulty[difficulty]
  const puzzle = [...solution] as number[]

  for (const index of shuffledIndexes()) {
    if (countClues(puzzle) <= targetClues) break

    const backup = puzzle[index]
    puzzle[index] = 0

    const solutions = countSolutions([...puzzle], 2)
    if (solutions !== 1) {
      puzzle[index] = backup
    }
  }

  return puzzle as CellValue[]
}

export function createPuzzle(difficulty: Difficulty): SudokuPuzzle {
  const solution = generateCompletedBoard()
  const initial = removeNumbersForDifficulty(solution, difficulty)
  return { initial, solution }
}
