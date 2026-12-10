import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { projects } from '@/lib/content';
import { renderApp } from './render';

describe('pages with the real content', () => {
  it('publishes the four projects in order, FriendHand featured', () => {
    expect(projects.map((p) => p.title)).toEqual(['FriendHand', 'Orbital Simulator', 'NASA SUITS', 'Checkpoint']);
    expect(projects.filter((p) => p.featured).map((p) => p.slug)).toEqual(['friendhand']);
  });

  it('renders the homepage composition in reading order', async () => {
    const { container } = await renderApp('/');
    const h1 = screen.getByRole('heading', { level: 1 });
    // One accessible heading, read as a name with a space between the two lines.
    expect(h1.textContent).toBe('Ethan Kazenske');
    expect(screen.getByText('Computer science at Purdue.')).toBeInTheDocument();
    expect(screen.getByText('I build software, robots, and simulations.')).toBeInTheDocument();

    // The portrait, with the About text underneath it and a link to the full page.
    expect(screen.getByRole('img', { name: /Ethan Kazenske in a navy suit/ })).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: /Show about me/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    const about = document.getElementById(toggle.getAttribute('aria-controls')!)!;
    expect(about).toHaveTextContent("I'm a Computer Science student at Purdue University");
    expect(within(about).getByRole('link', { name: 'More about me' })).toHaveAttribute('href', '/about/');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    // Then the projects the line runs through, in the chosen order.
    const stops = within(screen.getByRole('region', { name: 'Projects' })).getAllByRole('heading', { level: 3 });
    expect(stops.map((h) => h.textContent)).toEqual(['Checkpoint', 'FriendHand', 'Orbital Simulator', 'NASA SUITS']);
    expect(screen.getByRole('link', { name: 'View project: Checkpoint' })).toHaveAttribute('href', '/projects/checkpoint/');
    // Only the simulator has a picture so far; the rest show an honest empty frame.
    expect(screen.getByRole('img', { name: /A frame from the simulator/ })).toBeInTheDocument();
    expect(screen.getAllByText('Photo to come')).toHaveLength(3);
    expect(container.querySelector('canvas')).toBeNull();
    // Every project is in the sequence, so there are no leftover rows.
    expect(screen.queryByRole('region', { name: 'More projects' })).toBeNull();
  });

  it.each(['/', '/about/', '/projects/', '/experience/', '/contact/'])('never mentions aerospace on %s', async (path) => {
    await renderApp(path);
    expect(document.body.textContent).not.toMatch(/aerospace/i);
    expect(document.title + document.head.innerHTML).not.toMatch(/aerospace/i);
  });

  it('lists every project on the Work page', async () => {
    await renderApp('/projects/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Work');
    const list = screen.getByRole('list', { name: 'Projects' });
    expect(within(list).getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'FriendHand',
      'Orbital Simulator',
      'NASA SUITS',
      'Checkpoint',
    ]);
    // Every project shares the same year, so years are left out.
    expect(within(list).queryByText('2026')).toBeNull();
  });

  it('leads the Orbital Simulator page with the demo and a GitHub link that survives without it', async () => {
    const { container } = await renderApp('/projects/orbital-simulator/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Orbital Simulator');
    expect(screen.getByText(/shown here as a browser companion that runs the same orbital physics/)).toBeInTheDocument();
    // The demo stage is present (its code loads in the browser; jsdom shows the fallback).
    const stage = screen.getByRole('region', { name: 'Interactive demonstration: Orbital simulator' });
    const link = screen.getByRole('link', { name: /View original project on GitHub/ });
    expect(link).toHaveAttribute('href', 'https://github.com/ETpresKaz/CS-193-PROJECT');
    // The link sits directly after the demo, outside it.
    expect(stage.contains(link)).toBe(false);
    expect(stage.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.querySelector('a[href="https://github.com/ETpresKaz/CS-193-PROJECT"][rel="noopener noreferrer"]')).not.toBeNull();
  });

  it('explains Checkpoint with the intro and an example, still in progress', async () => {
    await renderApp('/projects/checkpoint/');
    expect(screen.getByText(/Checkpoint is a social accountability platform I’m building to help people follow through on commitments\./)).toBeInTheDocument();
    expect(await screen.findByText(/Say you want to work on a side project three nights this week\./)).toBeInTheDocument();
    expect(screen.getByText('In progress')).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('renders About with the bio, the portrait and linked current work', async () => {
    await renderApp('/about/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Engineer. Builder. Student.');
    expect(screen.getByText(/focused on building software products and exploring intelligent systems/)).toBeInTheDocument();
    expect(screen.getAllByRole('img').map((i) => i.getAttribute('alt'))).toEqual([
      'Ethan Kazenske in a navy suit and plaid tie, smiling on a stone balcony.',
    ]);
    const focus = screen.getByRole('region', { name: 'What I’m working on' });
    for (const [name, href] of [
      ['Checkpoint', '/projects/checkpoint/'],
      ['FriendHand', '/projects/friendhand/'],
      ['Orbital Simulator', '/projects/orbital-simulator/'],
      ['NASA SUITS', '/projects/nasa-suits/'],
    ]) {
      expect(within(focus).getByRole('link', { name: new RegExp(`^${name}`) })).toHaveAttribute('href', href);
    }
    expect(screen.queryByRole('link', { name: /résumé/i })).toBeNull();
  });

  it('renders the education entry on Experience', async () => {
    await renderApp('/experience/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Experience');
    expect(screen.getByRole('heading', { name: 'Purdue University' })).toBeInTheDocument();
    expect(screen.getByText('B.S. Computer Science')).toBeInTheDocument();
    expect(screen.getByText('2026–Present')).toBeInTheDocument();
  });

  it('renders Contact without inventing contact details', async () => {
    await renderApp('/contact/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Contact');
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
    const main = screen.getByRole('main');
    expect(main.querySelector('a[href="https://github.com/ETpresKaz"]')).toHaveAttribute('rel', 'noopener noreferrer');
    expect(main.querySelector('a[href="https://www.linkedin.com/in/ethan-kazenske-23b3b5361"]')).toBeInTheDocument();
  });

  it('renders the 404 page for unknown routes and unknown project slugs', async () => {
    await renderApp('/does/not/exist/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Page not found');
  });

  it('treats an unknown project slug as not found', async () => {
    await renderApp('/projects/no-such-project/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Page not found');
  });
});
