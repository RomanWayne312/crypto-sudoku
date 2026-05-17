import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { calculateFinalScore, calculateRunningScore } from '../game/scoring'
import { isPrefilled, toDigit } from '../game/sudoku'
import { isSolved, isValidPlacement } from '../game/validation'
import { addPlayFunPoints, endPlayFunGame, initPlayFun } from '../services/playFunService'
import type {
  CellValue,
  Difficulty,
  GamePhase,
  InputResult,
  ScoreBreakdown,
  StatusTone,
  SudokuPuzzle,
} from '../game/types'

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

export function useSudokuGame(difficulty: Difficulty) {
  const [gameSeed, setGameSeed] = useState(0)
  // puzzleKey encodes both difficulty and seed — single source of truth for re-generation.
  const puzzleKey = useMemo(() => `${difficulty}-${gameSeed}`, [difficulty, gameSeed])
  const [puzzle, setPuzzle] = useState<SudokuPuzzle | null>(null)
  const [isGenerating, setIsGenerating] = useState(true)
  const [board, setBoard] = useState<CellValue[]>(Array<CellValue>(81).fill(0))
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)
  const [mistakes, setMistakes] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [phase, setPhase] = useState<GamePhase>('ready')
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [finalScore, setFinalScore] = useState<ScoreBreakdown | null>(null)
  const [lastFeedback, setLastFeedback] = useState('Generating puzzle...')
  const [statusTone, setStatusTone] = useState<StatusTone>('neutral')
  // High-water mark: only ever increases so we never inflate PlayFun points (Bug #5).
  const syncedScoreRef = useRef(0)
  const endGameSentRef = useRef(false)

  // Bug #3 fix: offload puzzle generation to a Web Worker so the UI thread stays responsive.
  // Bug #7 fix: puzzleKey already encodes difficulty, so it's the only required dep.
  useEffect(() => {
    let cancelled = false

    syncedScoreRef.current = 0
    endGameSentRef.current = false
    setIsGenerating(true)
    setPuzzle(null)
    setBoard(Array<CellValue>(81).fill(0))
    setSelectedIndex(null)
    setMistakes(0)
    setHintsUsed(0)
    setPhase('ready')
    setElapsedSeconds(0)
    setFinalScore(null)
    setLastFeedback('Generating puzzle...')
    setStatusTone('neutral')

    const worker = new Worker(new URL('../game/puzzleWorker.ts', import.meta.url), { type: 'module' })

    worker.onmessage = (event: MessageEvent<SudokuPuzzle>) => {
      if (cancelled) return
      const nextPuzzle = event.data
      setPuzzle(nextPuzzle)
      setBoard(nextPuzzle.initial)
      setIsGenerating(false)
      setLastFeedback('Select a cell to begin.')
    }

    worker.onerror = () => {
      if (cancelled) return
      setIsGenerating(false)
      setLastFeedback('Failed to generate puzzle. Try a new game.')
    }

    worker.postMessage(difficulty)

    return () => {
      cancelled = true
      worker.terminate()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzleKey])

  useEffect(() => {
    void initPlayFun()
  }, [])

  useEffect(() => {
    if (phase !== 'playing' || isGenerating) return
    const timerId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1)
    }, 1000)

    return () => window.clearInterval(timerId)
  }, [isGenerating, phase])

  const ensureGameStarted = useCallback(() => {
    setPhase((prev) => (prev === 'ready' ? 'playing' : prev))
  }, [])

  const selectedValue = selectedIndex === null ? 0 : board[selectedIndex]
  const correctCellsFilled = useMemo(() => {
    if (!puzzle) return 0
    let count = 0
    for (let i = 0; i < board.length; i += 1) {
      if (board[i] !== 0 && board[i] === puzzle.solution[i]) {
        count += 1
      }
    }
    return count
  }, [board, puzzle])

  const runningScore = useMemo(
    () => calculateRunningScore(difficulty, correctCellsFilled, mistakes, hintsUsed),
    [difficulty, correctCellsFilled, mistakes, hintsUsed],
  )
  const currentScore = finalScore?.total ?? runningScore

  // Bug #5 fix: syncedScoreRef is a high-water mark — never lowered.
  // This prevents inflating PlayFun points when score dips due to penalties.
  useEffect(() => {
    if (isGenerating) return
    if (currentScore > syncedScoreRef.current) {
      const delta = currentScore - syncedScoreRef.current
      syncedScoreRef.current = currentScore
      void addPlayFunPoints(delta)
    }
  }, [currentScore, isGenerating])

  useEffect(() => {
    if (phase !== 'won' || !finalScore || endGameSentRef.current) return
    endGameSentRef.current = true
    void endPlayFunGame({
      score: finalScore.total,
      difficulty,
      elapsedSeconds,
      mistakes,
      hintsUsed,
    })
  }, [difficulty, elapsedSeconds, finalScore, hintsUsed, mistakes, phase])

  const completeIfSolved = useCallback(
    (nextBoard: CellValue[], nextPuzzle: SudokuPuzzle, overrides?: { mistakes?: number; hintsUsed?: number }) => {
      if (!isSolved(nextBoard, nextPuzzle.solution)) return
      setPhase('won')
      const nextMistakes = overrides?.mistakes ?? mistakes
      const nextHintsUsed = overrides?.hintsUsed ?? hintsUsed
      setFinalScore(calculateFinalScore(difficulty, elapsedSeconds, nextMistakes, nextHintsUsed))
      setStatusTone('success')
      setLastFeedback('Puzzle completed.')
    },
    [difficulty, elapsedSeconds, hintsUsed, mistakes],
  )

  // Bug #1 fix: don't penalise the player for tapping an already-correct cell.
  // Bug #4 fix: compute board result outside the setState call so we avoid
  //             mutating captured variables inside a state-updater function,
  //             which is unsafe in React Concurrent Mode.
  const setCellValue = useCallback(
    (value: number): InputResult => {
      if (phase === 'won' || isGenerating || !puzzle) return 'ignored'
      if (selectedIndex === null) return 'ignored'
      if (isPrefilled(puzzle.initial, selectedIndex)) return 'ignored'

      // Silently ignore attempts to overwrite a cell the player already solved.
      if (board[selectedIndex] !== 0 && board[selectedIndex] === puzzle.solution[selectedIndex]) {
        return 'ignored'
      }

      const nextDigit = toDigit(value)
      if (!nextDigit) {
        if (board[selectedIndex] === 0) return 'ignored'
        const cleared = [...board] as CellValue[]
        cleared[selectedIndex] = 0
        setBoard(cleared)
        setStatusTone('neutral')
        setLastFeedback('Cell cleared.')
        return 'cleared'
      }

      ensureGameStarted()

      // Compute the candidate board synchronously from the current snapshot.
      const nextBoard = [...board] as CellValue[]
      nextBoard[selectedIndex] = nextDigit

      const valid =
        isValidPlacement(nextBoard, selectedIndex, nextDigit) &&
        nextDigit === puzzle.solution[selectedIndex]

      if (!valid) {
        setMistakes((prev) => prev + 1)
        setStatusTone('error')
        setLastFeedback('Invalid move. Mistake +1.')
        return 'incorrect'
      }

      setBoard(nextBoard)
      setStatusTone('success')
      setLastFeedback('Correct move.')
      completeIfSolved(nextBoard, puzzle)
      return 'correct'
    },
    [board, completeIfSolved, ensureGameStarted, isGenerating, phase, puzzle, selectedIndex],
  )

  const useHint = useCallback((): boolean => {
    if (phase === 'won' || isGenerating || !puzzle) return false
    if (selectedIndex === null) return false
    if (isPrefilled(puzzle.initial, selectedIndex)) return false
    // Don't charge a hint if the cell already has the correct value.
    if (board[selectedIndex] === puzzle.solution[selectedIndex]) return false

    ensureGameStarted()

    const nextBoard = [...board] as CellValue[]
    nextBoard[selectedIndex] = puzzle.solution[selectedIndex]
    setBoard(nextBoard)

    const nextHintsUsed = hintsUsed + 1
    setHintsUsed(nextHintsUsed)
    setStatusTone('neutral')
    setLastFeedback('Hint used.')
    completeIfSolved(nextBoard, puzzle, { hintsUsed: nextHintsUsed })
    return true
  }, [board, completeIfSolved, ensureGameStarted, hintsUsed, isGenerating, phase, puzzle, selectedIndex])

  const startNewGame = useCallback(() => {
    setGameSeed((prev) => prev + 1)
  }, [])

  return {
    board,
    initial: puzzle?.initial ?? Array<CellValue>(81).fill(0),
    selectedIndex,
    selectedValue,
    mistakes,
    hintsUsed,
    phase,
    isGenerating,
    elapsedSeconds,
    timerText: formatTime(elapsedSeconds),
    score: currentScore,
    finalScore,
    statusText: lastFeedback,
    statusTone,
    setSelectedIndex,
    setCellValue,
    useHint,
    startNewGame,
  }
}
