import { Mascot } from '../components/Mascot';
import { useGameShell } from '../context/GameShellContext';
import { WORLDS } from '../data/gameMeta';
import { PLAYABLE_LEVELS } from '../data/localQuestionBank';

export function WorldsPage() {
  const { mascotId, totalStars, progress, startLevel } = useGameShell();

  return (
    <div className="page-stack">
      <section className="page-banner">
        <div>
          <h1>🗺️ Mindora World Map</h1>
          <p>
            You have <strong>{totalStars} ⭐</strong> stars! Play unlocked levels to earn XP,
            coins, and unlock new magical worlds.
          </p>
        </div>
        <Mascot id={mascotId} mood="curious" size={92} />
      </section>

      <section className="panel-card">
        <h2>Playable Adventure Levels</h2>
        <div className="level-grid">
          {PLAYABLE_LEVELS.map((lvl) => {
            const stars = progress.levelStars[lvl.id] ?? 0;
            const unlocked = totalStars >= lvl.requiredStars;
            return (
              <article key={lvl.id} className={`level-card ${unlocked ? '' : 'is-locked'}`}>
                <div className="level-card-top">
                  <span className="world-step">
                    {lvl.worldId === 'happy-forest' ? 'Happy Forest' : 'Puzzle Meadow'} · L{lvl.number}
                  </span>
                  <span className="level-stars" aria-label={`${stars} of 3 stars`}>
                    {'⭐'.repeat(stars)}{'☆'.repeat(3 - stars)}
                  </span>
                </div>
                <h3>{lvl.title}</h3>
                <p>{lvl.subtitle}</p>
                {unlocked ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => startLevel(lvl.id)}
                  >
                    {stars > 0 ? 'Replay Level →' : 'Play Level →'}
                  </button>
                ) : (
                  <span className="lock-chip">🔒 Earn {lvl.requiredStars} stars to unlock</span>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <div className="worlds-grid">
        {WORLDS.map((world) => {
          const isUnlocked = totalStars >= world.requiredStars;
          return (
            <article
              key={world.id}
              className={`world-card ${isUnlocked ? 'world-unlocked' : 'world-locked'}`}
            >
              <div
                className="world-card-badge"
                style={{ background: `linear-gradient(135deg, ${world.colorFrom}, ${world.colorTo})` }}
                aria-hidden="true"
              >
                {world.icon}
              </div>
              <div className="world-card-body">
                <span className="world-step">World {world.number}</span>
                <h2>{world.name}</h2>
                <p>{world.theme}</p>
                <div className="world-meta-row">
                  <span>{world.totalLevels} Levels</span>
                  <span>
                    {isUnlocked ? '✅ Unlocked' : `🔒 Needs ${world.requiredStars} Stars`}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
