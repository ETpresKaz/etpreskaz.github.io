/**
 * Exercises the project-page template and index components with fixture data, so
 * optional fields (role, links, media) are covered even before real content has them.
 */
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ProjectMedia } from '@/components/projects/ProjectMedia';
import { ProjectRows } from '@/components/projects/ProjectRows';
import { buildProjectIndex } from '@/lib/content';
import { asModules, makeProject } from './fixtures';

const fixtures = buildProjectIndex(
  asModules([
    makeProject({
      slug: 'first',
      title: 'First Project',
      order: 1,
      featured: true,
      githubUrl: 'https://github.com/example/first',
      role: 'Lead developer',
      coverImage: '/images/first.jpg',
      coverImageAlt: 'The first project',
      coverImagePosition: '30% 40%',
    }),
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

describe('project page', () => {
  it('opens with title, description, role and lead media, and ends with Back to Work and next project', async () => {
    const { renderApp } = await import('./render');
    await renderApp('/projects/first/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('First Project');
    expect(screen.getByText('Fixture description.')).toBeInTheDocument();
    expect(screen.getByText('Lead developer')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /source code/i })).toHaveAttribute('href', 'https://github.com/example/first');
    const img = screen.getByRole('img', { name: 'The first project' });
    expect(img).toHaveAttribute('src', '/images/first.jpg');

    const pager = screen.getByRole('navigation', { name: 'Project navigation' });
    expect(within(pager).getByRole('link', { name: 'Back to Work' })).toHaveAttribute('href', '/projects/');
    expect(within(pager).getByRole('link', { name: /next project: second project/i })).toHaveAttribute('href', '/projects/second/');
  });

  it('wraps the next-project link from the last project to the first', async () => {
    const { renderApp } = await import('./render');
    await renderApp('/projects/second/');
    const pager = screen.getByRole('navigation', { name: 'Project navigation' });
    expect(within(pager).getByRole('link', { name: /next project: first project/i })).toHaveAttribute('href', '/projects/first/');
    // No media and no role: nothing is invented.
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.queryByText('Role')).toBeNull();
    expect(screen.getByText('In progress')).toBeInTheDocument();
  });
});

describe('project components', () => {
  it('lists projects as linked index rows', () => {
    render(
      <MemoryRouter>
        <ProjectRows projects={fixtures} />
      </MemoryRouter>,
    );
    const links = screen.getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/projects/first/', '/projects/second/']);
    expect(links[0]).toHaveTextContent('First Project');
  });

  it('crops media with the configured focal point, and renders an empty frame only when asked', () => {
    const { container, rerender } = render(<ProjectMedia project={fixtures[0]!} aspectRatio="3 / 2" />);
    expect(container.querySelector('img')).toHaveStyle({ objectPosition: '30% 40%' });

    rerender(<ProjectMedia project={fixtures[1]!} />);
    expect(container).toBeEmptyDOMElement();

    rerender(<ProjectMedia project={fixtures[1]!} pendingLabel="Photo to come" />);
    expect(screen.getByText('Photo to come')).toBeInTheDocument();
  });
});
