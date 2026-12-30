import { SKILL_CATEGORIES } from '../data/gameMeta';

export function ProgressPage() {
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
      </section>

      <section className="panel-card">
        <h2>17 Reasoning &amp; Puzzle Skills</h2>
        <div className="skills-chip-grid">
          {SKILL_CATEGORIES.map((skill) => (
            <div key={skill} className="skill-chip">
              <span className="skill-name">{skill}</span>
              <span className="skill-bar" aria-hidden="true">
                <span className="skill-fill" style={{ width: '0%' }} />
              </span>
              <span className="skill-pct">Ready</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
