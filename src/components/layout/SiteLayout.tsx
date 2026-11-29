import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { LoadingState } from '@/components/ui/LoadingState';
import { useMediaQuery } from '@/lib/hooks';
import { Footer } from './Footer';
import { Navbar } from './Navbar';
import { PageContainer } from './PageContainer';

export function SiteLayout() {
  const [menuRequested, setMenuRequested] = useState(false);
  const closeMenu = useCallback(() => setMenuRequested(false), []);
  const toggleMenu = useCallback(() => setMenuRequested((o) => !o), []);
  const isDesktop = useMediaQuery('(min-width: 48rem)');
  // The mobile menu can't be open on desktop widths (e.g. after rotating or resizing).
  const menuOpen = menuRequested && !isDesktop;

  useRouteChangeEffects(closeMenu);

  // Lock background scrolling while the mobile menu is open.
  useEffect(() => {
    if (!menuOpen) return;
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, [menuOpen]);

  return (
    <div id="top" className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="sr-only z-[60] bg-ink px-4 py-3 text-small text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Navbar menuOpen={menuOpen} onMenuToggle={toggleMenu} onMenuClose={closeMenu} />
      <main id="main" tabIndex={-1} className="flex-1" inert={menuOpen}>
        <Suspense
          fallback={
            <PageContainer>
              <LoadingState className="min-h-[60svh]" />
            </PageContainer>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <div inert={menuOpen}>
        <Footer />
      </div>
    </div>
  );
}

/**
 * On client-side navigation: close the menu, scroll to top (or to the hash target),
 * and move focus to <main> so screen-reader users land on the new content.
 */
function useRouteChangeEffects(closeMenu: () => void) {
  const { pathname, hash } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    closeMenu();
    if (hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname, hash, closeMenu]);
}
