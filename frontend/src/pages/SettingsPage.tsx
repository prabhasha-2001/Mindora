import { useGameShell } from '../context/GameShellContext';

export function SettingsPage() {
  const { settings, updateSettings } = useGameShell();

  return (
    <div className="page-stack">
      <section className="page-banner">
        <div>
          <h1>⚙️ Settings &amp; Accessibility</h1>
          <p>Customize sound, gentle background music, animations, and learning pace.</p>
        </div>
      </section>

      <section className="panel-card settings-list">
        <label className="setting-row">
          <div>
            <strong>Sound Effects</strong>
            <p>Play joyful taps, star chimes, and celebration sounds.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
          />
        </label>

        <label className="setting-row">
          <div>
            <strong>Background Music</strong>
            <p>Soft ambient melodies (starts only after you turn it on).</p>
          </div>
          <input
            type="checkbox"
            checked={settings.musicEnabled}
            onChange={(e) => updateSettings({ musicEnabled: e.target.checked })}
          />
        </label>

        <div className="setting-slider-row">
          <label htmlFor="sfx-volume">Effects Volume: {settings.sfxVolume}%</label>
          <input
            id="sfx-volume"
            type="range"
            min={0}
            max={100}
            value={settings.sfxVolume}
            onChange={(e) => updateSettings({ sfxVolume: Number(e.target.value) })}
          />
        </div>

        <div className="setting-slider-row">
          <label htmlFor="music-volume">Music Volume: {settings.musicVolume}%</label>
          <input
            id="music-volume"
            type="range"
            min={0}
            max={100}
            value={settings.musicVolume}
            onChange={(e) => updateSettings({ musicVolume: Number(e.target.value) })}
          />
        </div>

        <label className="setting-row">
          <div>
            <strong>Animations</strong>
            <p>Turn off for calmer screens or reduced motion comfort.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.animationsEnabled}
            onChange={(e) => updateSettings({ animationsEnabled: e.target.checked })}
          />
        </label>

        <label className="setting-row">
          <div>
            <strong>Optional Puzzle Timer</strong>
            <p>Leave off for relaxed, no-rush learning.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.timerEnabled}
            onChange={(e) => updateSettings({ timerEnabled: e.target.checked })}
          />
        </label>
      </section>
    </div>
  );
}
