import { Mascot } from '../components/Mascot';
import { useGameShell } from '../context/GameShellContext';
import { MASCOTS } from '../data/gameMeta';

export function ProfilePage() {
  const { nickname, setNickname, mascotId, setMascotId } = useGameShell();
  const current = MASCOTS.find((m) => m.id === mascotId) ?? MASCOTS[0];

  return (
    <div className="page-stack">
      <section className="page-banner">
        <div className="profile-hero">
          <Mascot id={mascotId} mood="celebrate" size={110} />
          <div>
            <h1>{nickname}</h1>
            <p>
              Companion: <strong>{current.name}</strong> the {current.species} · Level 1 Explorer
            </p>
          </div>
        </div>
      </section>

      <section className="panel-card">
        <h2>Player Nickname</h2>
        <label className="field-label" htmlFor="nickname-input">
          Display name
        </label>
        <input
          id="nickname-input"
          type="text"
          className="text-input"
          maxLength={24}
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="Enter your explorer name"
        />
      </section>

      <section className="panel-card">
        <h2>Choose Your Animal Mascot</h2>
        <div className="mascot-picker-grid">
          {MASCOTS.map((m) => {
            const selected = m.id === mascotId;
            return (
              <button
                key={m.id}
                type="button"
                className={`mascot-option ${selected ? 'is-selected' : ''}`}
                aria-pressed={selected}
                onClick={() => setMascotId(m.id)}
              >
                <Mascot id={m.id} mood={selected ? 'happy' : 'idle'} size={86} />
                <strong>{m.name}</strong>
                <span className="mascot-species">{m.species}</span>
                <span className="mascot-tagline">{m.tagline}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
