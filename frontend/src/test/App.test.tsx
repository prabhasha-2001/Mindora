import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

vi.mock('../game/createMindoraGame', () => ({
  createMindoraGame: vi.fn((_container: HTMLElement, callbacks: { onStatsChange: (s: unknown) => void }) => {
    callbacks.onStatsChange({
      stars: 2,
      totalStars: 5,
      shapesMatched: 1,
      message: 'Mock meadow active',
    });
    return { destroy: vi.fn() };
  }),
}));

describe('Mindora home shell & navigation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));
  });

  it('renders home screen with animated mascot, play CTA, and offline-ready badge', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /hi, explorer/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /play adventure/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /interact with mindi/i })).toBeInTheDocument();
    expect(await screen.findByText(/local play/i)).toBeInTheDocument();
  });

  it('navigates between worlds, profile, and switches selected mascot', async () => {
    render(<App />);
    await screen.findByText(/local play/i);

    fireEvent.click(screen.getByRole('button', { name: /play adventure/i }));
    expect(screen.getByRole('heading', { name: /mindora world map/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /happy forest/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /genius galaxy/i })).toBeInTheDocument();

    const profileButtons = screen.getAllByRole('button', { name: /profile/i });
    fireEvent.click(profileButtons[0]);
    expect(screen.getByText(/choose your animal mascot/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /ollie/i }));
    expect(screen.getByText(/companion:/i)).toHaveTextContent('Ollie');
  });

  it('updates mascot mood on tap and saves animation preference in settings', async () => {
    render(<App />);
    await screen.findByText(/local play/i);

    fireEvent.click(screen.getByRole('button', { name: /interact with mindi/i }));
    expect(screen.getByText(/hiding in happy forest/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /settings/i }));
    const animToggle = screen.getByLabelText(/animations/i) as HTMLInputElement;
    expect(animToggle.checked).toBe(true);
    fireEvent.click(animToggle);
    expect(animToggle.checked).toBe(false);
  });

  it('lazy-loads the interactive Phaser playground with HUD and controls', async () => {
    render(<App />);
    await screen.findByText(/local play/i);

    fireEvent.click(screen.getByRole('button', { name: /try playground/i }));
    expect(await screen.findByRole('heading', { name: /happy forest interactive playground/i })).toBeInTheDocument();
    expect(await screen.findByText(/stars: 2 \/ 5/i)).toBeInTheDocument();
    expect(screen.getByText(/gem matched: 1 \/ 1/i)).toBeInTheDocument();
  });

  it('plays through Level 1 and awards stars and XP on completion', async () => {
    render(<App />);
    await screen.findByText(/local play/i);

    fireEvent.click(screen.getByRole('button', { name: /play adventure/i }));
    fireEvent.click(screen.getByRole('button', { name: /play level/i }));

    // Q1: 2, 4, 6, 8, ? -> 10
    expect(await screen.findByRole('heading', { name: /which number comes next/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /10/i }));
    expect(await screen.findByText(/sparkling thinking/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /next puzzle/i }));

    // Q2: alternating circle -> Red Circle
    fireEvent.click(await screen.findByRole('button', { name: /red circle/i }));
    fireEvent.click(await screen.findByRole('button', { name: /next puzzle/i }));

    // Q3: odd one out -> Carrot
    fireEvent.click(await screen.findByRole('button', { name: /carrot/i }));
    fireEvent.click(await screen.findByRole('button', { name: /finish level/i }));

    expect(await screen.findByRole('heading', { name: /level complete/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/earned 3 out of 3 stars/i)).toBeInTheDocument();
  });

  it('launches memory match and drag/tap pattern builder from modes', async () => {
    render(<App />);
    await screen.findByText(/local play/i);

    fireEvent.click(screen.getAllByRole('button', { name: /modes/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /start memory/i }));
    expect(await screen.findByRole('heading', { name: /animal memory match/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /hidden card/i })).toHaveLength(12);

    fireEvent.click(screen.getByRole('button', { name: /back to modes/i }));
    fireEvent.click(screen.getByRole('button', { name: /start visual/i }));
    expect(await screen.findByRole('heading', { name: /pattern builder/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /star \(tap or drag\)/i }));
    expect(await screen.findByText(/pattern complete/i)).toBeInTheDocument();
  });
});
