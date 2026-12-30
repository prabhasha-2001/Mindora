import { Mascot } from '../components/Mascot';
import { useGameShell } from '../context/GameShellContext';
import { WORLDS } from '../data/gameMeta';

export function WorldsPage() {
  const { mascotId } = useGameShell();

  return (
    <div className="page-stack">
      <section className="page-banner">
        <div>
          <h1>🗺️ Mindora World Map</h1>
          <p>
            Travel from Happy Forest to Genius Galaxy. Earn stars in each world to unlock the next
            magical adventure!
          </p>
        </div>
        <Mascot id={mascotId} mood="curious" size={92} />
      </section>

      <div className="worlds-grid">
        {WORLDS.map((world) => (
          <article
            key={world.id}
            className={`world-card ${world.unlocked ? 'world-unlocked' : 'world-locked'}`}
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
                  {world.unlocked ? '✅ Ready to Explore' : `🔒 Needs ${world.requiredStars} Stars`}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
