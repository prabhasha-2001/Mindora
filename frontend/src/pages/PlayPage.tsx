import { lazy, Suspense } from 'react';
import { Mascot } from '../components/Mascot';
import { useGameShell } from '../context/GameShellContext';

const PhaserPlayground = lazy(() => import('../components/PhaserPlayground'));

export function PlayPage() {
  const { mascotId, setRoute } = useGameShell();

  return (
    <div className="page-stack">
      <div className="play-topbar">
        <button type="button" className="btn btn-soft" style={{ width: 'auto' }} onClick={() => setRoute('home')}>
          ← Back Home
        </button>
        <span className="hero-chip" style={{ margin: 0 }}>
          Interactive Scene
        </span>
      </div>

      <Suspense
        fallback={
          <section className="panel-card loading-scene" role="status" aria-live="polite">
            <Mascot id={mascotId} mood="curious" size={110} />
            <h2>Loading Magical Meadow...</h2>
            <p>Preparing touch, mouse, and keyboard controls.</p>
          </section>
        }
      >
        <PhaserPlayground />
      </Suspense>
    </div>
  );
}
