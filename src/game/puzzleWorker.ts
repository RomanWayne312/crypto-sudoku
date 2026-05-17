import { createPuzzle } from './generator'
import type { Difficulty, SudokuPuzzle } from './types'

self.onmessage = (event: MessageEvent<Difficulty>) => {
  const puzzle: SudokuPuzzle = createPuzzle(event.data)
  self.postMessage(puzzle)
}
