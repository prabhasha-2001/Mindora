import { useEffect, useState } from 'react';
import { env } from './config/env';

type ApiStatus = 'checking' | 'online' | 'offline';

export function App() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>('checking');

  useEffect(() => {
    const controller = new AbortController();
    const url = `${env.apiBaseUrl}/api/health`;

    fetch(url, { signal: controller.signal })
      .then((res) => (res.ok ? setApiStatus('online') : setApiStatus('offline')))
      .catch(() => {
        if (!controller.signal.aborted) {
          setApiStatus('offline');
        }
      });

    return () => controller.abort();
  }, []);

  const statusLabel =
    apiStatus === 'online'
      ? 'Magic Engine Connected'
      : apiStatus === 'checking'
        ? 'Waking up Mindora...'
        : 'Offline Play Mode Ready';

  return (
    <main className="boot-shell">
      <section className="boot-card" aria-label="Mindora application shell">
        <img
          src="/mindora-logo.svg"
          alt="Mindora brain adventure logo"
          className="boot-logo"
        />
        <h1 className="boot-title">Welcome to {env.appName}!</h1>
        <p className="boot-subtitle">
          A cozy cartoon world of logic puzzles, pattern adventures, and friendly animal
          mascots.
        </p>
        <div className="status-pill" role="status" aria-live="polite">
          <span className="status-dot" aria-hidden="true" />
          <span>{statusLabel}</span>
        </div>
      </section>
    </main>
  );
}
