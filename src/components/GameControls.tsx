import type { Difficulty } from '../game/types'

type GameControlsProps = {
  difficulty: Difficulty
  timerText: string
  score: number
  mistakes: number
  bestScore: number
  dailyStreak: number
  isGenerating: boolean
  isCompleted: boolean
  onDifficultyChange: (difficulty: Difficulty) => void
  onHint: () => void
  onNewGame: () => void
}

const difficulties: Difficulty[] = ['Easy', 'Medium', 'Hard']

export function GameControls({
  difficulty,
  timerText,
  score,
  mistakes,
  bestScore,
  dailyStreak,
  isGenerating,
  isCompleted,
  onDifficultyChange,
  onHint,
  onNewGame,
}: GameControlsProps) {
  return (
    <section className="controls card">
      <label className="difficulty" htmlFor="difficulty">
        <span>Difficulty</span>
        <select
          id="difficulty"
          value={difficulty}
          disabled={isGenerating}
          onChange={(event) => onDifficultyChange(event.target.value as Difficulty)}
        >
          {difficulties.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
        </select>
      </label>

      <div className="stats-grid">
        <article className="stat">
          <span className="stat-label">Timer</span>
          <strong>{isGenerating ? '--:--' : timerText}</strong>
        </article>
        <article className="stat">
          <span className="stat-label">Score</span>
          <strong>{isGenerating ? 0 : score}</strong>
        </article>
        <article className="stat">
          <span className="stat-label">Mistakes</span>
          <strong className="mistakes">{isGenerating ? 0 : mistakes}</strong>
        </article>
      </div>

      <div className="meta-grid">
        <article className="stat">
          <span className="stat-label">Best Score</span>
          <strong>{bestScore}</strong>
        </article>
        <article className="stat">
          <span className="stat-label">Daily Streak</span>
          <strong>{dailyStreak}</strong>
        </article>
      </div>

      <div className="actions">
        <button className="action-btn" disabled={isCompleted || isGenerating} onClick={onHint} type="button">
          Hint
        </button>
        <button className="action-btn action-btn-primary" disabled={isGenerating} onClick={onNewGame} type="button">
          {isCompleted ? 'Play Again' : 'New Game'}
        </button>
      </div>
    </section>
  )
}
