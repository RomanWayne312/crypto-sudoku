import { DEFAULT_GRID_SIZE } from './constants'

const BOARD_CELLS = DEFAULT_GRID_SIZE * DEFAULT_GRID_SIZE

export function findEmptyCell(board: number[]): number {
  for (let i = 0; i < BOARD_CELLS; i += 1) {
    if (board[i] === 0) return i
  }
  return -1
}

export function isValidPlacement(board: number[], index: number, value: number): boolean {
  const row = Math.floor(index / DEFAULT_GRID_SIZE)
  const col = index % DEFAULT_GRID_SIZE

  for (let x = 0; x < DEFAULT_GRID_SIZE; x += 1) {
    if (board[row * DEFAULT_GRID_SIZE + x] === value && x !== col) return false
    if (board[x * DEFAULT_GRID_SIZE + col] === value && x !== row) return false
  }

  const boxRowStart = Math.floor(row / 3) * 3
  const boxColStart = Math.floor(col / 3) * 3
  for (let r = 0; r < 3; r += 1) {
    for (let c = 0; c < 3; c += 1) {
      const currentRow = boxRowStart + r
      const currentCol = boxColStart + c
      const currentIndex = currentRow * DEFAULT_GRID_SIZE + currentCol
      if (board[currentIndex] === value && currentIndex !== index) return false
    }
  }

  return true
}

export function solveBoard(board: number[]): boolean {
  const emptyIndex = findEmptyCell(board)
  if (emptyIndex === -1) return true

  for (let value = 1; value <= 9; value += 1) {
    board[emptyIndex] = value
    if (!isValidPlacement(board, emptyIndex, value)) {
      board[emptyIndex] = 0
      continue
    }

    if (solveBoard(board)) return true
    board[emptyIndex] = 0
  }

  return false
}

export function countSolutions(board: number[], limit = 2): number {
  const emptyIndex = findEmptyCell(board)
  if (emptyIndex === -1) return 1

  let solutions = 0
  for (let value = 1; value <= 9; value += 1) {
    board[emptyIndex] = value
    if (!isValidPlacement(board, emptyIndex, value)) {
      board[emptyIndex] = 0
      continue
    }

    solutions += countSolutions(board, limit)
    if (solutions >= limit) {
      board[emptyIndex] = 0
      return solutions
    }
    board[emptyIndex] = 0
  }

  board[emptyIndex] = 0
  return solutions
}

export function isSolved(board: number[], solution: number[]): boolean {
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] !== solution[i]) return false
  }
  return true
}
