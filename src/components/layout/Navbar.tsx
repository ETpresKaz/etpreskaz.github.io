import { lazy, Suspense, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';
import { PageContainer } from './PageContainer';

const MENU_ID = 'mobile-menu';

// The mobile menu (and the Motion library it animates with) loads on demand,
// keeping both out of the initial bundle. It is prefetched on hover/focus/touch.
const loadMobileMenu = () => import('./MobileMenu');
const MobileMenu = lazy(() => loadMobileMenu().then((m) => ({ default: m.MobileMenu })));

export interface NavbarProps {
  menuOpen: boolean;
  onMenuToggle: () => void;
  onMenuClose: () => void;
}

export function Navbar({ menuOpen, onMenuToggle, onMenuClose }: NavbarProps) {
  const { navigation, social, shortName, name } = siteConfig;
  const toggleRef = useRef<HTMLButtonElement>(null);
  // Stay mounted after first open so the exit animation can play.
  const [menuMounted, setMenuMounted] = useState(false);
  if (menuOpen && !menuMounted) setMenuMounted(true);
  const prefetch = () => void loadMobileMenu();

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-background">
      <PageContainer className="flex h-nav items-center justify-between gap-8">
        <Link
          to="/"
          className="font-display text-[1.375rem] leading-none font-bold tracking-[-0.03em] text-ink"
          aria-label={`${name} — home`}
        >
          {shortName}
          <span className="text-accent">.</span>
        </Link>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-8 lg:gap-10">
            {navigation.map((item) => (
              <li key={item.href}>
                <NavLink
                  to={item.href}
                  className={({ isActive }) =>
                    cn(
                      'link-underline py-1 text-[0.8125rem] font-medium uppercase tracking-[0.08em]',
                      isActive ? 'text-accent-ink' : 'text-ink hover:text-accent-ink',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            {social.github && (
              <li className="border-l border-line pl-8 lg:pl-10">
                <ExternalLink
                  href={social.github}
                  className="py-1 text-[0.8125rem] font-medium uppercase tracking-[0.08em] text-ink"
                >
                  GitHub
                </ExternalLink>
              </li>
            )}
          </ul>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className="-mr-3 inline-flex min-h-11 items-center gap-3 px-3 text-[0.8125rem] font-medium uppercase tracking-[0.08em] text-ink md:hidden"
          aria-expanded={menuOpen}
          aria-controls={MENU_ID}
          onClick={onMenuToggle}
          onPointerEnter={prefetch}
          onFocus={prefetch}
          onTouchStart={prefetch}
        >
          <span>{menuOpen ? 'Close' : 'Menu'}</span>
          <span aria-hidden="true" className="relative block h-2.5 w-5">
            <span
              className={cn(
                'absolute left-0 block h-px w-full bg-ink transition-transform duration-250',
                menuOpen ? 'top-1/2 rotate-45' : 'top-0',
              )}
            />
            <span
              className={cn(
                'absolute left-0 block h-px w-full bg-ink transition-transform duration-250',
                menuOpen ? 'top-1/2 -rotate-45' : 'bottom-0',
              )}
            />
          </span>
        </button>
      </PageContainer>

      {(menuOpen || menuMounted) && (
        <Suspense fallback={null}>
          <MobileMenu open={menuOpen} id={MENU_ID} onClose={onMenuClose} returnFocusRef={toggleRef} />
        </Suspense>
      )}
    </header>
  );
}
