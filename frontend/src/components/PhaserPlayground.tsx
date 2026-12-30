import { useEffect, useRef, useState } from 'react';
import { createMindoraGame } from '../game/createMindoraGame';

export default function PhaserPlayground() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [runKey, setRunKey] = useState(0);
  const [stars, setStars] = useState(0);
  const [totalStars, setTotalStars] = useState(5);
  const [shapesMatched, setShapesMatched] = useState(0);
  const [message, setMessage] = useState('Tap stars, drag the gem, or use Arrow / WASD keys!');
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    setCompleted(false);
    const game = createMindoraGame(container, {
      onStatsChange: (stats) => {
        setStars(stats.stars);
        setTotalStars(stats.totalStars);
        setShapesMatched(stats.shapesMatched);
        setMessage(stats.message);
      },
      onComplete: () => setCompleted(true),
    });

    return () => {
      game.destroy(true);
    };
  }, [runKey]);

  return (
    <section className="panel-card phaser-panel" aria-label="Interactive Happy Forest Playground">
      <div className="panel-head">
        <div>
          <h2>🌲 Happy Forest Interactive Playground</h2>
          <p className="phaser-status" role="status" aria-live="polite">
            {message}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-soft phaser-reset-btn"
          onClick={() => {
            setStars(0);
            setShapesMatched(0);
            setCompleted(false);
            setRunKey((k) => k + 1);
          }}
        >
          ↻ Reset Scene
        </button>
      </div>

      <div className="phaser-hud">
        <span>⭐ Stars: {stars} / {totalStars}</span>
        <span>🧩 Gem Matched: {shapesMatched} / 1</span>
        {completed && <span className="phaser-win-pill">🎉 Playground Complete!</span>}
      </div>

      <div ref={hostRef} className="phaser-canvas-host" aria-label="Phaser game canvas" />

      <div className="phaser-controls-tip">
        <span>📱 Touch / Tap / Swipe</span>
        <span>🖱️ Click &amp; Drag</span>
        <span>⌨️ Arrow / WASD + Space</span>
      </div>
    </section>
  );
}
