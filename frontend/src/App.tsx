import { AmbientBackdrop } from './components/AmbientBackdrop';
import { MemoryMatchGame } from './components/MemoryMatchGame';
import { NavBar } from './components/NavBar';
import { PatternPuzzleGame } from './components/PatternPuzzleGame';
import { env } from './config/env';
import { GameShellProvider, useGameShell } from './context/GameShellContext';
import { HomePage } from './pages/HomePage';
import { LevelQuizPage } from './pages/LevelQuizPage';
import { ModesPage } from './pages/ModesPage';
import { ProfilePage } from './pages/ProfilePage';
import { PlayPage } from './pages/PlayPage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';
import { WorldsPage } from './pages/WorldsPage';

function MindoraShell() {
  const { route, reducedMotion } = useGameShell();

  return (
    <div className={`app-shell ${reducedMotion ? 'reduced-motion' : ''}`}>
      <AmbientBackdrop />
      <NavBar />
      <main className="main-content" id="main-content">
        {route === 'home' && <HomePage />}
        {route === 'worlds' && <WorldsPage />}
        {route === 'modes' && <ModesPage />}
        {route === 'play' && <PlayPage />}
        {route === 'level' && <LevelQuizPage />}
        {route === 'memory' && <MemoryMatchGame />}
        {route === 'pattern' && <PatternPuzzleGame />}
        {route === 'progress' && <ProgressPage />}
        {route === 'profile' && <ProfilePage />}
        {route === 'settings' && <SettingsPage />}
      </main>
    </div>
  );
}

export function App() {
  return (
    <GameShellProvider apiBaseUrl={env.apiBaseUrl}>
      <MindoraShell />
    </GameShellProvider>
  );
}
