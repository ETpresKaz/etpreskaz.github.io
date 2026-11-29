import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { projects } from '@/lib/content';
import { renderApp } from './render';

describe('pages with the current (empty) project set', () => {
  it('has no published projects yet', () => {
    // If this fails, projects were added — the empty-state tests below then no longer apply.
    expect(projects).toHaveLength(0);
  });

  it('renders the homepage hero, sections and an intentional empty state', async () => {
    const { container } = await renderApp('/');
    // Static decorative dot field: a plain image, hidden from assistive tech.
    const shader = container.querySelector('section[aria-labelledby="hero-title"] > img');
    expect(shader).toHaveAttribute('src', '/hero-field.svg');
    expect(shader).toHaveAttribute('alt', '');
    expect(shader).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getAllByText('Software Engineering / AI / Robotics')).toHaveLength(2);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/I build\s*things that\s*matter\./i);
    expect(screen.getByRole('link', { name: /explore my work/i })).toHaveAttribute('href', '#work');
    expect(screen.getByRole('heading', { name: 'Selected Work' })).toBeInTheDocument();
    expect(screen.getByText('Case studies in preparation.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /all projects/i })).toBeNull();
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Purdue University' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /let.s talk/i })).toHaveAttribute('href', '/contact/');
  });

  it.each(['/', '/about/', '/projects/', '/experience/', '/contact/'])('never mentions aerospace on %s', async (path) => {
    await renderApp(path);
    expect(document.body.textContent).not.toMatch(/aerospace/i);
    expect(document.title + document.head.innerHTML).not.toMatch(/aerospace/i);
  });

  it('renders the projects page empty state without list markup', async () => {
    await renderApp('/projects/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Work.');
    expect(screen.getByText('The index is open.')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: /projects/i })).toBeNull();
  });

  it('renders About with the provided bio, current focus and no portrait placeholder', async () => {
    await renderApp('/about/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Engineer\.\s*Builder\.\s*Student\./);
    expect(screen.getByText(/focused on building software products and exploring intelligent systems/)).toBeInTheDocument();
    expect(screen.getByText(/full-stack application development, robotics, artificial intelligence, and physics simulation/)).toBeInTheDocument();
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Currently focused on' })).toBeInTheDocument();
    for (const name of ['Checkpoint', 'FriendHand', 'Orbital Simulator', 'NASA SUITS']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    }
    expect(screen.queryByRole('link', { name: /résumé/i })).toBeNull();
  });

  it('renders the confirmed education entry on Experience', async () => {
    await renderApp('/experience/');
    expect(screen.getByRole('heading', { name: 'Purdue University' })).toBeInTheDocument();
    expect(screen.getByText('B.S. Computer Science')).toBeInTheDocument();
    expect(screen.getByText('2026–Present')).toBeInTheDocument();
  });

  it('renders Contact without inventing contact details', async () => {
    await renderApp('/contact/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Have something interesting in mind?');
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull();
    const main = screen.getByRole('main');
    expect(main.querySelector('a[href="https://github.com/ETpresKaz"]')).toHaveAttribute('rel', 'noopener noreferrer');
    expect(main.querySelector('a[href="https://www.linkedin.com/in/ethan-kazenske-23b3b5361"]')).toBeInTheDocument();
  });

  it('renders the 404 page for unknown routes and unknown project slugs', async () => {
    await renderApp('/does/not/exist/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/off the\s*drawing/i);
  });

  it('treats an unknown project slug as not found', async () => {
    await renderApp('/projects/no-such-project/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/off the\s*drawing/i);
  });
});
