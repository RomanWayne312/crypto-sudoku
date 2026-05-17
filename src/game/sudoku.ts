import type { CellPosition, CellValue, Digit } from './types'

const BOARD_SIZE = 9
const BOX_SIZE = 3

export function toIndex(row: number, col: number): number {
  return row * BOARD_SIZE + col
}

export function toPosition(index: number): CellPosition {
  return {
    row: Math.floor(index / BOARD_SIZE),
    col: index % BOARD_SIZE,
  }
}

export function sameBox(a: CellPosition, b: CellPosition): boolean {
  return (
    Math.floor(a.row / BOX_SIZE) === Math.floor(b.row / BOX_SIZE) &&
    Math.floor(a.col / BOX_SIZE) === Math.floor(b.col / BOX_SIZE)
  )
}

export function isPrefilled(initial: CellValue[], index: number): boolean {
  return initial[index] !== 0
}

export function toDigit(value: number): Digit | null {
  if (value >= 1 && value <= 9) {
    return value as Digit
  }

  return null
}
