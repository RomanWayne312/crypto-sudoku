import { sameBox, toPosition } from '../game/sudoku'
import type { CellValue, StatusTone } from '../game/types'

type SudokuBoardProps = {
  board: CellValue[]
  initial: CellValue[]
  selectedIndex: number | null
  isGenerating: boolean
  isCompleted: boolean
  onSelectCell: (index: number) => void
  onDigitInput: (digit: number) => void
  statusText: string
  statusTone: StatusTone
}

function classNames(...names: Array<string | false>): string {
  return names.filter(Boolean).join(' ')
}

export function SudokuBoard({
  board,
  initial,
  selectedIndex,
  isGenerating,
  isCompleted,
  onSelectCell,
  onDigitInput,
  statusText,
  statusTone,
}: SudokuBoardProps) {
  const selectedPosition = selectedIndex === null ? null : toPosition(selectedIndex)
  const selectedValue = selectedIndex === null ? 0 : board[selectedIndex]

  return (
    <section className="board-wrap card">
      {isGenerating ? (
        <div className="loading-board" role="status" aria-live="polite">
          <div className="loading-spinner" />
          <p>Generating puzzle...</p>
        </div>
      ) : (
        <div className="sudoku-grid" aria-label="Sudoku board">
          {board.map((value, index) => {
            const position = toPosition(index)
            const isCellSelected = selectedIndex === index
            const inSelectedGroup =
              selectedPosition !== null &&
              (position.row === selectedPosition.row ||
                position.col === selectedPosition.col ||
                sameBox(position, selectedPosition))
            const sameNumber = selectedValue !== 0 && value !== 0 && selectedValue === value
            const prefilled = initial[index] !== 0
            const thickRight = position.col === 2 || position.col === 5
            const thickBottom = position.row === 2 || position.row === 5

            return (
              <button
                aria-label={`Row ${position.row + 1} Column ${position.col + 1}`}
                className={classNames(
                  'cell',
                  prefilled && 'cell-prefilled',
                  inSelectedGroup && 'cell-group',
                  sameNumber && 'cell-same',
                  isCellSelected && 'cell-selected',
                  thickRight && 'cell-block-right',
                  thickBottom && 'cell-block-bottom',
                )}
                key={index}
                onClick={() => onSelectCell(index)}
                type="button"
                disabled={isCompleted}
              >
                {value === 0 ? '' : value}
              </button>
            )
          })}
        </div>
      )}

      <div className="numpad" aria-label="Number pad">
        {Array.from({ length: 9 }).map((_, index) => {
          const digit = index + 1
          return (
            <button
              className="numpad-btn"
              key={digit}
              onClick={() => onDigitInput(digit)}
              type="button"
              disabled={isCompleted || isGenerating}
            >
              {digit}
            </button>
          )
        })}
        <button
          className="numpad-btn numpad-clear"
          onClick={() => onDigitInput(0)}
          type="button"
          disabled={isCompleted || isGenerating}
        >
          Clear
        </button>
      </div>

      <div className={classNames('status-row', statusTone === 'error' && 'status-row-error', statusTone === 'success' && 'status-row-success')}>
        <p>{statusText}</p>
      </div>
    </section>
  )
}
