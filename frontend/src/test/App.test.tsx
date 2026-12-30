import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { App } from '../App';

describe('App shell', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders Mindora branding and offline-ready fallback status', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('offline'));
    render(<App />);

    expect(screen.getByAltText(/mindora brain adventure logo/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /welcome to mindora/i })).toBeInTheDocument();
    expect(await screen.findByText(/offline play mode ready/i)).toBeInTheDocument();
  });
});
