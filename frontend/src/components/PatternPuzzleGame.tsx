import { useState } from 'react';
import { Mascot } from './Mascot';
import { useGameShell } from '../context/GameShellContext';
import { playSfx } from '../utils/sound';

interface PatternSlot {
  id: string;
  symbol: string;
  label: string;
}

const TARGET_SEQUENCE: PatternSlot[] = [
  { id: 's1', symbol: '⭐', label: 'Star' },
  { id: 's2', symbol: '🌙', label: 'Moon' },
  { id: 's3', symbol: '⭐', label: 'Star' },
  { id: 's4', symbol: '🌙', label: 'Moon' },
];

const CHOICES: PatternSlot[] = [
  { id: 'star', symbol: '⭐', label: 'Star' },
  { id: 'moon', symbol: '🌙', label: 'Moon' },
  { id: 'cloud', symbol: '☁️', label: 'Cloud' },
  { id: 'sun', symbol: '☀️', label: 'Sun' },
];

export function PatternPuzzleGame() {
  const { mascotId, settings, setRoute, recordAnswer } = useGameShell();
  const [placed, setPlaced] = useState<PatternSlot | null>(null);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [status, setStatus] = useState('Drag or tap the right sky shape into the mystery box!');
  const [solved, setSolved] = useState(false);

  const handlePlace = (choice: PatternSlot) => {
    if (solved) return;
    setPlaced(choice);
    if (choice.id === 'star') {
      setSolved(true);
      setStatus('Brilliant! Star, Moon, Star, Moon, Star — pattern complete!');
      recordAnswer('visual_reasoning', true, 35, 15, 0, 4000);
      playSfx('levelComplete', settings.soundEnabled, settings.sfxVolume);
    } else {
      setStatus(`Good guess (${choice.label})! Check the alternating order and try again.`);
      playSfx('encourage', settings.soundEnabled, settings.sfxVolume);
    }
  };

  return (
    <div className="page-stack">
      <div className="play-topbar">
        <button type="button" className="btn btn-soft" style={{ width: 'auto' }} onClick={() => setRoute('modes')}>
          ← Back to Modes
        </button>
        <button type="button" className="btn btn-primary" onClick={() => setRoute('play')}>
          Open Phaser Meadow →
        </button>
      </div>

      <section className="panel-card quiz-card">
        <div className="quiz-header">
          <Mascot id={mascotId} mood={solved ? 'celebrate' : 'curious'} size={96} />
          <div>
            <h1 className="quiz-prompt">🧩 Drag-and-Drop Pattern Builder</h1>
            <p className="phaser-status" role="status" aria-live="polite">{status}</p>
          </div>
        </div>

        <div className="visual-strip" aria-label="Sequence with missing piece">
          {TARGET_SEQUENCE.map((slot) => (
            <span key={slot.id} className="visual-tile" aria-label={slot.label}>
              {slot.symbol}
            </span>
          ))}
          <div
            className={`visual-tile is-mystery ${solved ? 'is-solved-slot' : ''}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const choiceId = e.dataTransfer.getData('text/plain');
              const match = CHOICES.find((c) => c.id === choiceId);
              if (match) handlePlace(match);
            }}
            aria-label={placed ? `Placed ${placed.label}` : 'Drop or tap piece here'}
          >
            {placed ? placed.symbol : '?'}
          </div>
        </div>

        <div className="options-grid" role="group" aria-label="Draggable shape pieces">
          {CHOICES.map((c) => (
            <button
              key={c.id}
              type="button"
              draggable={!solved}
              onDragStart={(e) => e.dataTransfer.setData('text/plain', c.id)}
              onClick={() => handlePlace(c)}
              className="option-card"
            >
              <span className="option-visual" aria-hidden="true">{c.symbol}</span>
              <span className="option-label">{c.label} (tap or drag)</span>
            </button>
          ))}
        </div>
      </section>

      <section className="panel-card rotation-panel">
        <h2>↻ Interactive Rotation Check</h2>
        <p className="phaser-status">
          Tap the arrow or button to turn it 90° clockwise. Current angle: <strong>{rotationDeg}°</strong>
        </p>
        <div className="rotation-stage">
          <button
            type="button"
            className="rotation-tile"
            onClick={() => {
              playSfx('tap', settings.soundEnabled, settings.sfxVolume);
              setRotationDeg((d) => (d + 90) % 360);
            }}
            aria-label={`Rotate arrow, currently at ${rotationDeg} degrees`}
          >
            <span style={{ display: 'inline-block', transform: `rotate(${rotationDeg}deg)`, transition: 'transform 0.25s ease' }}>
              ⬆️
            </span>
          </button>
          <button
            type="button"
            className="btn btn-soft"
            style={{ width: 'auto' }}
            onClick={() => {
              playSfx('tap', settings.soundEnabled, settings.sfxVolume);
              setRotationDeg((d) => (d + 90) % 360);
            }}
          >
            Turn 90° ↻
          </button>
        </div>
      </section>
    </div>
  );
}
