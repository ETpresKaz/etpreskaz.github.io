import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { siteConfig } from '@/config/site';
import { preloadRoute } from '@/routes';
import { renderApp } from './render';

const originalSocial = { ...siteConfig.social };
afterEach(() => {
  siteConfig.social = { ...originalSocial };
});

const primaryNav = () => screen.getAllByRole('navigation', { name: 'Primary' })[0]!;

describe('navigation', () => {
  it('renders the logo and every configured link', async () => {
    await renderApp('/');
    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'Ethan Kazenske — home' })).toHaveTextContent('EK.');
    for (const item of siteConfig.navigation) {
      expect(within(primaryNav()).getByRole('link', { name: item.label })).toHaveAttribute('href', item.href);
    }
  });

  it('marks the active page, including nested project routes', async () => {
    await renderApp('/about/');
    expect(within(primaryNav()).getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
    expect(within(primaryNav()).getByRole('link', { name: 'Work' })).not.toHaveAttribute('aria-current');
  });

  it('shows the GitHub link only when configured, as a safe external link', async () => {
    siteConfig.social.github = '';
    const { unmount } = await renderApp('/');
    expect(within(primaryNav()).queryByRole('link', { name: /github/i })).toBeNull();
    unmount();

    siteConfig.social.github = 'https://github.com/example';
    await renderApp('/');
    const link = within(primaryNav()).getByRole('link', { name: /github/i });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('opens the mobile menu, locks scrolling, and closes with Escape returning focus', async () => {
    const user = userEvent.setup();
    await renderApp('/');
    const toggle = screen.getByRole('button', { name: /menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const menu = await screen.findByTestId('mobile-menu');
    expect(within(menu).getByRole('link', { name: /about/i })).toBeInTheDocument();
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.getElementById('main')).toHaveAttribute('inert');

    await user.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('navigates client-side and moves focus to the main landmark', async () => {
    const user = userEvent.setup();
    await renderApp('/');
    await act(() => preloadRoute('/experience/'));
    await user.click(within(primaryNav()).getByRole('link', { name: 'Experience' }));
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Experience.'));
    expect(document.getElementById('main')).toHaveFocus();
    expect(document.title).toBe('Experience — Ethan Kazenske');
  });

  it('provides a skip link to the main content', async () => {
    await renderApp('/');
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
  });
});
