import { useEffect, useState } from 'react'
import { AppShell } from './components/AppShell'
import { GameControls } from './components/GameControls'
import { SudokuBoard } from './components/SudokuBoard'
import { TopBar } from './components/TopBar'
import { WinScreen } from './components/WinScreen'
import { useGameSession } from './hooks/useGameSession'
import { useSudokuGame } from './hooks/useSudokuGame'
import type { Difficulty } from './game/types'
import { toIndex, toPosition } from './game/sudoku'
import {
  getGameProgressFromStorage,
  recordCompletedGame,
  saveLastDifficulty,
} from './services/storage'
import './styles/app.css'

function App() {
  const { statusText: sessionStatusText } = useGameSession()
  const [progress, setProgress] = useState(() => getGameProgressFromStorage())
  const [difficulty, setDifficulty] = useState<Difficulty>(progress.lastDifficulty)
  const {
    board,
    initial,
    selectedIndex,
    score,
    mistakes,
    hintsUsed,
    phase,
    isGenerating,
    timerText,
    finalScore,
    statusText,
    statusTone,
    setSelectedIndex,
    setCellValue,
    startNewGame,
    useHint,
  } = useSudokuGame(difficulty)

  // Bug #9 fix: arrow-key navigation across the 9×9 grid.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (phase === 'won') return

      if (event.key >= '1' && event.key <= '9') {
        setCellValue(Number(event.key))
        return
      }

      if (event.key === 'Backspace' || event.key === 'Delete' || event.key === '0') {
        setCellValue(0)
        return
      }

      if (event.key.startsWith('Arrow')) {
        event.preventDefault()
        setSelectedIndex((prev) => {
          const current = prev ?? 0
          const { row, col } = toPosition(current)
          let newRow = row
          let newCol = col
          if (event.key === 'ArrowUp') newRow = Math.max(0, row - 1)
          else if (event.key === 'ArrowDown') newRow = Math.min(8, row + 1)
          else if (event.key === 'ArrowLeft') newCol = Math.max(0, col - 1)
          else if (event.key === 'ArrowRight') newCol = Math.min(8, col + 1)
          return toIndex(newRow, newCol)
        })
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [phase, setCellValue, setSelectedIndex])

  const handleDifficultyChange = (nextDifficulty: Difficulty) => {
    setDifficulty(nextDifficulty)
    setProgress(saveLastDifficulty(nextDifficulty))
  }

  const handleHint = () => {
    useHint()
  }

  const handleNewGame = () => {
    startNewGame()
  }

  const handleDigitInput = (digit: number) => {
    setCellValue(digit)
  }

  useEffect(() => {
    if (phase !== 'won' || !finalScore) return
    setProgress(recordCompletedGame(finalScore.total))
  }, [finalScore, phase])

  // Bug #2 fix: game feedback (statusText) always takes priority over contextual hints.
  // "Selected value X" info is already communicated via cell highlighting on the board.
  const resolvedStatusText = isGenerating
    ? 'Preparing a fresh crypto puzzle...'
    : statusText || sessionStatusText

  return (
    <AppShell>
      <TopBar />
      <GameControls
        difficulty={difficulty}
        mistakes={mistakes}
        score={score}
        timerText={timerText}
        bestScore={progress.bestScore}
        dailyStreak={progress.dailyStreak}
        isGenerating={isGenerating}
        isCompleted={phase === 'won'}
        onDifficultyChange={handleDifficultyChange}
        onHint={handleHint}
        onNewGame={handleNewGame}
      />
      <SudokuBoard
        board={board}
        initial={initial}
        isGenerating={isGenerating}
        isCompleted={phase === 'won'}
        selectedIndex={selectedIndex}
        onDigitInput={handleDigitInput}
        onSelectCell={setSelectedIndex}
        statusTone={statusTone}
        statusText={resolvedStatusText}
      />
      {phase === 'won' && finalScore ? (
        <WinScreen
          difficulty={difficulty}
          timerText={timerText}
          mistakes={mistakes}
          hintsUsed={hintsUsed}
          score={finalScore}
          onRestart={handleNewGame}
        />
      ) : null}
    </AppShell>
  )
}

export default App
