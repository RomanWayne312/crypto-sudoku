import type { Difficulty, ScoreBreakdown } from '../game/types'

type WinScreenProps = {
  difficulty: Difficulty
  timerText: string
  mistakes: number
  hintsUsed: number
  score: ScoreBreakdown
  onRestart: () => void
}

export function WinScreen({
  difficulty,
  timerText,
  mistakes,
  hintsUsed,
  score,
  onRestart,
}: WinScreenProps) {
  return (
    <div className="modal-overlay" role="presentation">
      <section className="win-screen card" role="status" aria-live="polite">
        <p className="eyebrow">Puzzle Completed</p>
        <h2>You solved it</h2>
        <p className="win-total">Final Score: {score.total}</p>

        <div className="win-grid">
          <p>Difficulty: {difficulty}</p>
          <p>Time: {timerText}</p>
          <p>Mistakes: {mistakes}</p>
          <p>Hints: {hintsUsed}</p>
          <p>Base: {score.base}</p>
          <p>Speed Bonus: +{score.speedBonus}</p>
          <p>Mistake Penalty: -{score.mistakePenalty}</p>
          <p>Hint Penalty: -{score.hintPenalty}</p>
        </div>

        <button className="action-btn action-btn-primary" onClick={onRestart} type="button">
          Play Again
        </button>
      </section>
    </div>
  )
}
