import { useGameShell } from '../context/GameShellContext';
import type { NavRoute } from '../data/gameMeta';

const NAV_ITEMS: { route: NavRoute; label: string; icon: string }[] = [
  { route: 'home', label: 'Home', icon: '🏠' },
  { route: 'worlds', label: 'Worlds', icon: '🗺️' },
  { route: 'modes', label: 'Modes', icon: '🎮' },
  { route: 'progress', label: 'Progress', icon: '📈' },
  { route: 'profile', label: 'Profile', icon: '🦊' },
  { route: 'settings', label: 'Settings', icon: '⚙️' },
];

export function NavBar() {
  const { route, setRoute, apiStatus } = useGameShell();

  return (
    <>
      <header className="topbar">
        <button
          type="button"
          className="brand-button"
          onClick={() => setRoute('home')}
          aria-label="Go to Mindora Home"
        >
          <img src="/mindora-logo.svg" alt="Mindora" className="topbar-logo" />
        </button>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.route}
              type="button"
              className={`nav-pill ${route === item.route ? 'is-active' : ''}`}
              aria-current={route === item.route ? 'page' : undefined}
              onClick={() => setRoute(item.route)}
            >
              <span aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div
          className={`conn-badge conn-${apiStatus}`}
          title={
            apiStatus === 'online'
              ? 'Backend API connected'
              : apiStatus === 'checking'
                ? 'Connecting to Mindora API'
                : 'Playing in local offline-ready mode'
          }
        >
          <span className="conn-dot" aria-hidden="true" />
          <span className="conn-text">
            {apiStatus === 'online' ? 'Online' : apiStatus === 'checking' ? 'Syncing' : 'Local Play'}
          </span>
        </div>
      </header>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {NAV_ITEMS.slice(0, 5).map((item) => (
          <button
            key={item.route}
            type="button"
            className={`mobile-nav-btn ${route === item.route ? 'is-active' : ''}`}
            aria-current={route === item.route ? 'page' : undefined}
            onClick={() => setRoute(item.route)}
          >
            <span className="mobile-nav-icon" aria-hidden="true">
              {item.icon}
            </span>
            <span className="mobile-nav-label">{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
