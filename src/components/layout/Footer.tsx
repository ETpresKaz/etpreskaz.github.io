import { Link } from 'react-router';
import { ContactLinks } from '@/components/content/ContactLinks';
import { siteConfig } from '@/config/site';
import { Arrow } from '@/components/ui/Arrow';
import { PageContainer } from './PageContainer';

export function Footer() {
  const { name, shortName, navigation, locationShort } = siteConfig;

  return (
    <footer className="theme-dark">
      <PageContainer className="pt-stack pb-10">
        <div className="grid grid-cols-12 gap-x-6 gap-y-12">
          <div className="col-span-12 flex flex-col gap-6 lg:col-span-5">
            <Link
              to="/"
              aria-label={`${name} — home`}
              className="w-fit font-display text-[clamp(4rem,2rem+8vw,9rem)] leading-[0.8] font-bold tracking-[-0.05em]"
            >
              {shortName}
              <span className="text-accent">.</span>
            </Link>
            <p className="max-w-[34ch] text-small text-ink-muted">
              {name} — {siteConfig.title}. {siteConfig.degree}, {siteConfig.university}.
            </p>
          </div>

          <nav aria-label="Footer" className="col-span-6 md:col-span-4 lg:col-span-2 lg:col-start-7">
            <p className="label mb-4">Index</p>
            <ul className="flex flex-col gap-2">
              <li>
                <Link to="/" className="link-underline text-small hover:text-accent-ink">
                  Home
                </Link>
              </li>
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="link-underline text-small hover:text-accent-ink">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <FooterContact />

          <div className="col-span-12 md:col-span-4 lg:col-span-2">
            <p className="label mb-4">Colophon</p>
            <p className="text-small text-ink-muted">
              Set in Space Grotesk, Inter and IBM&nbsp;Plex&nbsp;Mono. Static site, no tracking.
            </p>
          </div>
        </div>

        <div className="mt-stack flex flex-col gap-4 border-t border-line pt-6 font-mono text-micro uppercase text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {__BUILD_YEAR__} {name}
          </p>
          <p>{locationShort}</p>
          <a href="#top" className="group link-underline inline-flex w-fit items-center gap-2 hover:text-ink">
            Back to top <Arrow direction="n" />
          </a>
        </div>
      </PageContainer>
    </footer>
  );
}

function FooterContact() {
  return (
    <div className="col-span-6 md:col-span-4 lg:col-span-2">
      <p className="label mb-4">Elsewhere</p>
      <ContactLinks variant="compact" />
      <Link to="/contact/" className="group link-underline mt-2 inline-flex items-baseline gap-1.5 text-small hover:text-accent-ink">
        Contact <Arrow />
      </Link>
    </div>
  );
}
