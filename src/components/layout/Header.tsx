import { Link, NavLink } from 'react-router';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';
import { PageContainer } from './PageContainer';

/** Site header: EK on the left, the three primary links on the right. In normal flow. */
export function Header() {
  const { navigation, shortName, name } = siteConfig;

  return (
    <header className="border-t-[6px] border-cobalt">
      <PageContainer className="flex items-baseline justify-between gap-6 py-5 md:py-8">
        <Link
          to="/"
          aria-label={`${name} — home`}
          className="font-display text-[1.75rem] leading-none font-semibold text-cobalt uppercase transition-[color] hover:text-ink"
        >
          {shortName}
        </Link>

        <nav aria-label="Primary">
          <ul className="flex items-baseline gap-5 sm:gap-8">
            {navigation.map((item) => (
              <li key={item.href}>
                <NavLink
                  to={item.href}
                  className={({ isActive }) =>
                    cn(
                      'text-small font-medium underline-offset-[0.3em] transition-[color] hover:text-cobalt hover:underline',
                      isActive && 'text-cobalt underline decoration-2',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </PageContainer>
    </header>
  );
}
