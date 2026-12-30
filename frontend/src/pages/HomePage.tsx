import { useState } from 'react';
import { Mascot } from '../components/Mascot';
import { useGameShell } from '../context/GameShellContext';
import { MASCOTS, WORLDS, type MascotMood } from '../data/gameMeta';

const MOOD_LINES: Record<MascotMood, string> = {
  idle: 'Ready for a magical brain adventure today?',
  happy: 'Yay! Tap Play whenever you are ready!',
  curious: 'Ooh, I wonder what puzzle is hiding in Happy Forest...',
  encourage: 'Every puzzle helps your brain grow stronger!',
  celebrate: 'Woohoo! You are a sparkling puzzle explorer!',
  sleep: 'Zzz... tap me to wake up and play!',
};

export function HomePage() {
  const { nickname, mascotId, setRoute, totalStars, progress, playerLevel } = useGameShell();
  const [mood, setMood] = useState<MascotMood>('happy');
  const mascot = MASCOTS.find((m) => m.id === mascotId) ?? MASCOTS[0];
  const nextMoodOrder: MascotMood[] = ['happy', 'curious', 'celebrate', 'encourage', 'sleep'];

  const handlePatMascot = () => {
    const idx = nextMoodOrder.indexOf(mood);
    setMood(nextMoodOrder[(idx + 1) % nextMoodOrder.length]);
  };

  return (
    <div className="page-stack">
      {/* Hero Banner */}
      <section className="hero-card" aria-label="Welcome hero">
        <div className="hero-copy">
          <span className="hero-chip">✨ World 1 · Happy Forest</span>
          <h1 className="hero-title">
            Hi, <span className="text-gradient">{nickname}</span>!
          </h1>
          <p className="hero-bubble" role="status" aria-live="polite">
            <strong>{mascot.name}:</strong> {MOOD_LINES[mood]}
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => setRoute('worlds')}
            >
              ▶ Play Adventure
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => setRoute('play')}
            >
              ⚡ Try Playground
            </button>
          </div>
        </div>

        <button
          type="button"
          className="hero-mascot-btn"
          onClick={handlePatMascot}
          aria-label={`Interact with ${mascot.name} the ${mascot.species}`}
          title="Tap to change mascot reaction!"
        >
          <Mascot id={mascotId} mood={mood} size={196} label={`${mascot.name} waving`} />
          <span className="mascot-hint">Tap {mascot.name}!</span>
        </button>
      </section>

      {/* Progress Summary Strip */}
      <section className="stats-grid" aria-label="Quick progress overview">
        <article className="stat-card">
          <span className="stat-icon" aria-hidden="true">⭐</span>
          <div>
            <p className="stat-value">{totalStars} / 132</p>
            <p className="stat-label">Stars Earned</p>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon" aria-hidden="true">✨</span>
          <div>
            <p className="stat-value">{progress.xp} XP</p>
            <p className="stat-label">Explorer Level {playerLevel}</p>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon" aria-hidden="true">🔥</span>
          <div>
            <p className="stat-value">{progress.streakDays} Days</p>
            <p className="stat-label">Daily Streak</p>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-icon" aria-hidden="true">🪙</span>
          <div>
            <p className="stat-value">{progress.coins}</p>
            <p className="stat-label">Sparkle Coins</p>
          </div>
        </article>
      </section>

      {/* Feature Row: Daily Challenge + Rewards */}
      <section className="split-grid">
        <article className="feature-card feature-daily">
          <span className="feature-badge">Daily Quest</span>
          <h2>🌟 Today&apos;s Daily Challenge</h2>
          <p>
            Solve a playful mix of pattern, memory, and visual logic puzzles to earn bonus XP and
            sparkle coins.
          </p>
          <button type="button" className="btn btn-light" onClick={() => setRoute('modes')}>
            View Challenge →
          </button>
        </article>

        <article className="feature-card feature-rewards">
          <span className="feature-badge">Collectibles</span>
          <h2>🎁 Mascot Rewards Chest</h2>
          <p>
            Choose from 6 adorable animal buddies now — unlock skins, hats, and magical worlds as
            you collect stars!
          </p>
          <button type="button" className="btn btn-light" onClick={() => setRoute('profile')}>
            Choose Mascot →
          </button>
        </article>
      </section>

      {/* Worlds Preview */}
      <section className="panel-card" aria-label="Worlds preview">
        <div className="panel-head">
          <h2>🗺️ Adventure Worlds</h2>
          <button type="button" className="link-btn" onClick={() => setRoute('worlds')}>
            See full map →
          </button>
        </div>

        <div className="world-strip">
          {WORLDS.slice(0, 4).map((w) => (
            <button
              key={w.id}
              type="button"
              className={`world-mini ${w.unlocked ? 'is-open' : 'is-locked'}`}
              onClick={() => setRoute('worlds')}
            >
              <span
                className="world-mini-icon"
                style={{ background: `linear-gradient(135deg, ${w.colorFrom}, ${w.colorTo})` }}
                aria-hidden="true"
              >
                {w.icon}
              </span>
              <strong>{w.name}</strong>
              <span className="world-mini-meta">
                {w.unlocked ? 'Unlocked' : `🔒 ${w.requiredStars} stars`}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
