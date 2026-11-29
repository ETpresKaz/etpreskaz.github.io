import { AnimatePresence, LazyMotion, m } from 'motion/react';
import { useEffect, useRef, type RefObject } from 'react';
import { NavLink } from 'react-router';
import { ContactLinks } from '@/components/content/ContactLinks';
import { siteConfig } from '@/config/site';
import { loadMotionFeatures, motionConfig } from '@/lib/motion';
import { cn, padNumber } from '@/lib/utils';

export interface MobileMenuProps {
  open: boolean;
  id: string;
  onClose: () => void;
  /** Receives focus when the menu is dismissed with Escape. */
  returnFocusRef: RefObject<HTMLElement | null>;
}

/**
 * Full-height mobile navigation panel. Focus moves into the panel on open; the rest
 * of the page is made inert by SiteLayout; Escape closes and returns focus.
 */
export function MobileMenu({ open, id, onClose, returnFocusRef }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>('a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        returnFocusRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose, returnFocusRef]);

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <AnimatePresence>
        {open && (
          <m.div
            ref={panelRef}
            id={id}
            key="mobile-menu"
            data-testid="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: motionConfig.duration.base, ease: motionConfig.ease.out }}
            className="fixed inset-x-0 top-nav bottom-0 z-40 flex flex-col overflow-y-auto bg-background md:hidden"
          >
            <nav aria-label="Primary" className="px-gutter pt-8">
              <ul className="border-b border-line">
                {siteConfig.navigation.map((item, i) => (
                  <li key={item.href} className="border-t border-line">
                    <NavLink
                      to={item.href}
                      onClick={onClose}
                      className={({ isActive }) =>
                        cn(
                          'flex items-baseline justify-between py-5 font-display text-h2 uppercase transition-colors duration-150',
                          isActive ? 'text-accent' : 'text-ink hover:text-accent-ink',
                        )
                      }
                    >
                      <span>{item.label}</span>
                      <span className="label">{padNumber(i + 1)}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-auto grid grid-cols-2 gap-6 px-gutter py-8">
              <ContactLinks variant="compact" include={['github', 'linkedin', 'email']} />
              <p className="label self-end text-right">{siteConfig.locationShort}</p>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </LazyMotion>
  );
}
