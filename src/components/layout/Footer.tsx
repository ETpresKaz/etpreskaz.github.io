import { Link } from 'react-router';
import { getContactChannels } from '@/components/content/ContactLinks';
import { siteConfig } from '@/config/site';
import { PageContainer } from './PageContainer';

/** A rule, the name on the left and the external profiles on the right. */
export function Footer() {
  const profiles = getContactChannels().filter((c) => c.id === 'github' || c.id === 'linkedin');

  return (
    <footer>
      <PageContainer>
        <div className="flex flex-col gap-4 border-t border-ink py-8 sm:flex-row sm:items-baseline sm:justify-between">
          <Link to="/" className="link w-fit text-small font-medium no-underline">
            {siteConfig.name}
          </Link>
          {profiles.length > 0 && (
            <ul className="flex flex-wrap gap-x-8 gap-y-2 text-small" aria-label="Profiles">
              {profiles.map((c) => (
                <li key={c.id}>
                  <a href={c.href} target="_blank" rel="noopener noreferrer" className="link">
                    {c.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </PageContainer>
    </footer>
  );
}
