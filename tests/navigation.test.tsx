import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { siteConfig } from '@/config/site';
import { preloadRoute } from '@/routes';
import { renderApp } from './render';

const primaryNav = () => screen.getByRole('navigation', { name: 'Primary' });

describe('navigation', () => {
  it('renders EK and the three primary links, always visible (no menu toggle)', async () => {
    await renderApp('/');
    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'Ethan Kazenske — home' })).toHaveTextContent('EK');
    expect(siteConfig.navigation.map((i) => i.label)).toEqual(['Work', 'About', 'Contact']);
    for (const item of siteConfig.navigation) {
      expect(within(primaryNav()).getByRole('link', { name: item.label })).toHaveAttribute('href', item.href);
    }
    expect(screen.queryByRole('button', { name: /menu/i })).toBeNull();
  });

  it('marks the active page', async () => {
    await renderApp('/about/');
    expect(within(primaryNav()).getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
    expect(within(primaryNav()).getByRole('link', { name: 'Work' })).not.toHaveAttribute('aria-current');
  });

  it('marks Work as active on project pages', async () => {
    await renderApp('/projects/friendhand/');
    expect(within(primaryNav()).getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page');
  });

  it('links external profiles in the footer as safe new-tab links', async () => {
    await renderApp('/');
    const footer = screen.getByRole('contentinfo');
    for (const name of [/github/i, /linkedin/i]) {
      const link = within(footer).getByRole('link', { name });
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('navigates client-side and moves focus to the main landmark', async () => {
    const user = userEvent.setup();
    await renderApp('/');
    await act(() => preloadRoute('/contact/'));
    await user.click(within(primaryNav()).getByRole('link', { name: 'Contact' }));
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Contact'));
    expect(document.getElementById('main')).toHaveFocus();
    expect(document.title).toBe('Contact — Ethan Kazenske');
  });

  it('provides a skip link to the main content', async () => {
    await renderApp('/');
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
  });
});
