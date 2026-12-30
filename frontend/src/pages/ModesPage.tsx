import { useGameShell } from '../context/GameShellContext';
import { GAME_MODES } from '../data/gameMeta';

export function ModesPage() {
  const { setRoute, startLevel } = useGameShell();

  const handleLaunch = (modeId: string) => {
    switch (modeId) {
      case 'adventure':
        setRoute('worlds');
        break;
      case 'quick':
        startLevel('hf-1');
        break;
      case 'daily':
        startLevel('hf-2');
        break;
      case 'memory':
        setRoute('memory');
        break;
      case 'visual':
        setRoute('pattern');
        break;
      case 'practice':
        startLevel('hf-3');
        break;
    }
  };

  return (
    <div className="page-stack">
      <section className="page-banner">
        <div>
          <h1>🎮 Game Modes</h1>
          <p>Pick how you want to train today — timed challenges or calm, untimed exploration.</p>
        </div>
      </section>

      <div className="modes-grid">
        {GAME_MODES.map((mode) => (
          <article key={mode.id} className="mode-card">
            <div className="mode-top">
              <span
                className="mode-icon"
                style={{ backgroundColor: `${mode.accent}22`, color: mode.accent }}
                aria-hidden="true"
              >
                {mode.icon}
              </span>
              <span className="mode-badge" style={{ backgroundColor: `${mode.accent}22`, color: '#2D225A' }}>
                {mode.badge}
              </span>
            </div>
            <h2>{mode.title}</h2>
            <p>{mode.description}</p>
            <button type="button" className="btn btn-primary" onClick={() => handleLaunch(mode.id)}>
              Start {mode.title.split(' ')[0]} →
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
