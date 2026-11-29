/**
 * Exercises the case-study template and project components with fixture data
 * (the real content directory is empty).
 */
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ProjectList } from '@/components/projects/ProjectList';
import { SelectedWork } from '@/components/projects/SelectedWork';
import { buildProjectIndex } from '@/lib/content';
import { asModules, makeProject } from './fixtures';

const fixtures = buildProjectIndex(
  asModules([
    makeProject({ slug: 'first', title: 'First Project', order: 1, featured: true, githubUrl: 'https://github.com/example/first', role: 'Lead' }),
    makeProject({ slug: 'second', title: 'Second Project', order: 2, status: 'in-progress' }),
  ]),
  [],
  [],
);

vi.mock('@/lib/content', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/content')>();
  return {
    ...actual,
    get projects() {
      return fixtures;
    },
    getProjectBySlug: (slug: string) => actual.getProjectBySlug(slug, fixtures),
    getAdjacentProjects: (slug: string) => actual.getAdjacentProjects(slug, fixtures),
  };
});

describe('project components', () => {
  it('renders the case-study template with metadata and generated neighbours', async () => {
    const { renderApp } = await import('./render');
    await renderApp('/projects/first/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('First Project');
    expect(screen.getByText('Project 01')).toBeInTheDocument();
    const details = screen.getByRole('complementary', { name: 'Project details' });
    expect(within(details).getByText('Lead')).toBeInTheDocument();
    expect(within(details).getByRole('link', { name: /source code/i })).toHaveAttribute('href', 'https://github.com/example/first');

    const pager = screen.getByRole('navigation', { name: 'Project navigation' });
    expect(within(pager).getByRole('link', { name: /next project/i })).toHaveAttribute('href', '/projects/second/');
    expect(within(pager).queryByRole('link', { name: /previous project/i })).toBeNull();
    expect(within(pager).getByRole('link', { name: /back to all projects/i })).toHaveAttribute('href', '/projects/');
  });

  it('lists projects as an index with status text (not colour alone)', () => {
    render(
      <MemoryRouter>
        <ProjectList projects={fixtures} />
      </MemoryRouter>,
    );
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(2);
    expect(within(rows[1]!).getByText('In progress')).toBeInTheDocument();
  });

  it('shows featured projects as showcases with a link to the full index', () => {
    render(
      <MemoryRouter>
        <SelectedWork featured={fixtures.filter((p) => p.featured)} totalPublished={2} number="01" />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'First Project' })).toHaveAttribute('href', '/projects/first/');
    expect(screen.getByRole('link', { name: /all projects \(02\)/i })).toBeInTheDocument();
    expect(screen.queryByText('Case studies in preparation.')).toBeNull();
  });

  it('keeps an empty state when projects exist but none are featured', () => {
    render(
      <MemoryRouter>
        <SelectedWork featured={[]} totalPublished={2} number="01" />
      </MemoryRouter>,
    );
    expect(screen.getByText('Case studies in preparation.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse the project index/i })).toBeInTheDocument();
  });
});
