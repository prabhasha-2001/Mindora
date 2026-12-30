import { Mascot } from '../components/Mascot';
import { useGameShell } from '../context/GameShellContext';
import { SKILL_CATEGORIES } from '../data/gameMeta';

function toKey(label: string): string {
  return label
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

export function ProgressPage() {
  const { progress, totalStars, playerLevel, mascotId, setRoute } = useGameShell();
  const overallAcc =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const entries = Object.entries(progress.categoryStats);
  const weak = entries.filter(([, s]) => s.attempts >= 2 && s.correct / s.attempts < 0.5);
  const strong = entries.filter(([, s]) => s.attempts >= 2 && s.correct / s.attempts >= 0.8);

  const coachNote =
    progress.totalAnswered === 0
      ? 'Play your first Happy Forest level and I will personalize your next challenge!'
      : weak.length > 0
        ? `Let's try a gentle practice round on ${weak[0][0].replace(/_/g, ' ')} together!`
        : strong.length > 0
          ? 'Sparkling momentum! You are ready for trickier levels and bonus stars!'
          : 'Great progress! Keep exploring different puzzle skills at your own pace.';

  return (
    <div className="page-stack">
      <section className="page-banner">
        <div>
          <h1>📈 Reasoning Progress</h1>
          <p>
            Mindora tracks your reasoning skill progress, brain-training performance, and game
            achievements. It does not provide a scientifically validated clinical IQ score.
          </p>
        </div>
        <Mascot id={mascotId} mood={strong.length > 0 ? 'celebrate' : 'happy'} size={88} />
      </section>

      <section className="stats-grid" aria-label="Performance totals">
        <article className="stat-card">
          <span className="stat-icon" aria-hidden="true">🎯</span>
          <div>
            <p className="stat-value">{overallAcc}%</p>
            <p className="stat-label">Overall Accuracy</p>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon" aria-hidden="true">⭐</span>
          <div>
            <p className="stat-value">{totalStars}</p>
            <p className="stat-label">Total Stars</p>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon" aria-hidden="true">🏁</span>
          <div>
            <p className="stat-value">{progress.completedLevels.length}</p>
            <p className="stat-label">Levels Cleared</p>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon" aria-hidden="true">✨</span>
          <div>
            <p className="stat-value">Lvl {playerLevel}</p>
            <p className="stat-label">{progress.xp} XP Earned</p>
          </div>
        </article>
      </section>

      <section className="panel-card">
        <div className="panel-head">
          <h2>🦉 Learning Coach</h2>
          <button type="button" className="btn btn-soft" style={{ width: 'auto' }} onClick={() => setRoute('worlds')}>
            Practice Now →
          </button>
        </div>
        <p className="phaser-status">{coachNote}</p>
      </section>

      <section className="panel-card">
        <h2>17 Reasoning &amp; Puzzle Skills</h2>
        <div className="skills-chip-grid">
          {SKILL_CATEGORIES.map((skill) => {
            const stat = progress.categoryStats[toKey(skill)];
            const pct = stat && stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;
            const label =
              stat && stat.attempts > 0 ? `${pct}% (${stat.correct}/${stat.attempts})` : 'Ready';
            return (
              <div key={skill} className="skill-chip">
                <span className="skill-name">{skill}</span>
                <span className="skill-bar" aria-hidden="true">
                  <span className="skill-fill" style={{ width: `${pct}%` }} />
                </span>
                <span className="skill-pct">{label}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
