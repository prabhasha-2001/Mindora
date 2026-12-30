import { useEffect, useState } from 'react';
import { Mascot } from './Mascot';
import { useGameShell } from '../context/GameShellContext';
import { playSfx } from '../utils/sound';

interface CardItem {
  uid: string;
  symbol: string;
  label: string;
  flipped: boolean;
  matched: boolean;
}

const ANIMAL_PAIRS = [
  { symbol: '🦊', label: 'Fox' },
  { symbol: '🐰', label: 'Bunny' },
  { symbol: '🦉', label: 'Owl' },
  { symbol: '🐼', label: 'Panda' },
  { symbol: '🐿️', label: 'Squirrel' },
  { symbol: '🐱', label: 'Cat' },
];

function buildDeck(): CardItem[] {
  const deck: CardItem[] = [];
  ANIMAL_PAIRS.forEach((p, idx) => {
    deck.push({ uid: `a-${idx}`, symbol: p.symbol, label: p.label, flipped: false, matched: false });
    deck.push({ uid: `b-${idx}`, symbol: p.symbol, label: p.label, flipped: false, matched: false });
  });
  // Deterministic-safe Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function MemoryMatchGame() {
  const { mascotId, settings, setRoute, recordAnswer } = useGameShell();
  const [cards, setCards] = useState<CardItem[]>(() => buildDeck());
  const [selected, setSelected] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [won, setWon] = useState(false);
  const [status, setStatus] = useState('Tap two cards to find matching animal friends!');

  useEffect(() => {
    if (selected.length !== 2) return;
    setLocked(true);
    const [firstId, secondId] = selected;
    const first = cards.find((c) => c.uid === firstId);
    const second = cards.find((c) => c.uid === secondId);
    if (!first || !second) {
      setSelected([]);
      setLocked(false);
      return;
    }

    if (first.symbol === second.symbol) {
      playSfx('correct', settings.soundEnabled, settings.sfxVolume);
      const updated = cards.map((c) =>
        c.uid === firstId || c.uid === secondId ? { ...c, matched: true, flipped: true } : c
      );
      setCards(updated);
      setSelected([]);
      setLocked(false);
      setStatus(`Yay! You matched ${first.label}!`);
      if (updated.every((c) => c.matched)) {
        setWon(true);
        recordAnswer('memory_challenges', true, 45, 20, 0, moves * 1500);
        playSfx('levelComplete', settings.soundEnabled, settings.sfxVolume);
        setStatus('Woohoo! You matched every animal pair!');
      }
    } else {
      playSfx('encourage', settings.soundEnabled, settings.sfxVolume);
      setStatus('Not a match yet — remember where those friends are hiding!');
      const timer = setTimeout(() => {
        setCards((prev) =>
          prev.map((c) =>
            c.uid === firstId || c.uid === secondId ? { ...c, flipped: false } : c
          )
        );
        setSelected([]);
        setLocked(false);
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [selected, cards, settings.soundEnabled, settings.sfxVolume, recordAnswer, moves]);

  const handleFlip = (card: CardItem) => {
    if (locked || card.flipped || card.matched) return;
    playSfx('tap', settings.soundEnabled, settings.sfxVolume);
    setCards((prev) => prev.map((c) => (c.uid === card.uid ? { ...c, flipped: true } : c)));
    const nextSelected = [...selected, card.uid];
    setSelected(nextSelected);
    if (nextSelected.length === 2) {
      setMoves((m) => m + 1);
    }
  };

  const reset = () => {
    setCards(buildDeck());
    setSelected([]);
    setMoves(0);
    setLocked(false);
    setWon(false);
    setStatus('Tap two cards to find matching animal friends!');
  };

  const matchedPairs = cards.filter((c) => c.matched).length / 2;

  return (
    <div className="page-stack">
      <div className="play-topbar">
        <button type="button" className="btn btn-soft" style={{ width: 'auto' }} onClick={() => setRoute('modes')}>
          ← Back to Modes
        </button>
        <button type="button" className="btn btn-soft" style={{ width: 'auto' }} onClick={reset}>
          ↻ Shuffle Again
        </button>
      </div>

      <section className="panel-card memory-panel">
        <div className="quiz-header">
          <Mascot id={mascotId} mood={won ? 'celebrate' : 'curious'} size={96} />
          <div>
            <h1 className="quiz-prompt">🃏 Animal Memory Match</h1>
            <p className="phaser-status" role="status" aria-live="polite">{status}</p>
            <div className="phaser-hud" style={{ marginTop: 8 }}>
              <span>Pairs: {matchedPairs} / {ANIMAL_PAIRS.length}</span>
              <span>Moves: {moves}</span>
              {won && <span className="phaser-win-pill">+45 XP · +20 Coins!</span>}
            </div>
          </div>
        </div>

        <div className="memory-grid" role="group" aria-label="Memory cards">
          {cards.map((card) => (
            <button
              key={card.uid}
              type="button"
              className={`memory-card ${card.flipped || card.matched ? 'is-open' : ''} ${card.matched ? 'is-matched' : ''}`}
              aria-label={card.flipped || card.matched ? `${card.label} card` : 'Hidden card'}
              onClick={() => handleFlip(card)}
            >
              <span aria-hidden="true">{card.flipped || card.matched ? card.symbol : '✦'}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
