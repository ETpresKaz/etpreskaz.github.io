import { siteConfig, type SiteConfig } from '@/config/site';
import { cn, getResumeUrl } from '@/lib/utils';
import { Arrow } from '@/components/ui/Arrow';

export interface ContactChannel {
  id: 'email' | 'github' | 'linkedin' | 'resume';
  label: string;
  /** Display text. */
  value: string;
  href: string;
  external: boolean;
}

/** Contact channels that are actually configured — never renders placeholders. */
export function getContactChannels(config: SiteConfig = siteConfig): ContactChannel[] {
  const channels: ContactChannel[] = [];
  if (config.email) {
    channels.push({ id: 'email', label: 'Email', value: config.email, href: `mailto:${config.email}`, external: false });
  }
  if (config.social.github) {
    const user = config.social.github.match(/github\.com\/([^/?#]+)/i)?.[1];
    channels.push({ id: 'github', label: 'GitHub', value: user ? `@${user}` : prettyUrl(config.social.github), href: config.social.github, external: true });
  }
  if (config.social.linkedin) {
    // Profile URLs often end in an opaque ID, so show the name instead.
    channels.push({ id: 'linkedin', label: 'LinkedIn', value: config.name, href: config.social.linkedin, external: true });
  }
  const resume = getResumeUrl(config);
  if (resume) channels.push({ id: 'resume', label: 'Résumé', value: 'Download PDF', href: resume, external: false });
  return channels;
}

function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

export interface ContactLinksProps {
  /** 'rows': large editorial rows (Contact page). 'compact': small list (footer, menu). */
  variant?: 'rows' | 'compact';
  include?: ContactChannel['id'][];
  className?: string;
}

export function ContactLinks({ variant = 'rows', include, className }: ContactLinksProps) {
  const channels = getContactChannels().filter((c) => !include || include.includes(c.id));
  if (!channels.length) return null;

  if (variant === 'compact') {
    return (
      <ul className={cn('flex flex-col gap-2', className)}>
        {channels.map((c) => (
          <li key={c.id}>
            <a
              href={c.href}
              className="group link-underline inline-flex items-baseline gap-1.5 text-small hover:text-accent-ink"
              {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              {...(c.id === 'resume' ? { download: true } : {})}
            >
              {c.label}
              <Arrow direction={c.id === 'resume' ? 'se' : 'ne'} className="text-[0.85em]" />
              {c.external && <span className="sr-only"> (opens in a new tab)</span>}
            </a>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={cn('border-b border-line', className)}>
      {channels.map((c) => (
        <li key={c.id} className="border-t border-line">
          <a
            href={c.href}
            className="group grid grid-cols-12 items-baseline gap-x-6 gap-y-2 py-6 transition-colors duration-150 hover:text-accent-ink md:py-8"
            {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            {...(c.id === 'resume' ? { download: true } : {})}
          >
            <span className="label col-span-12 md:col-span-3">{c.label}</span>
            <span className="col-span-11 break-all font-display text-h3 md:col-span-8">{c.value}</span>
            <Arrow direction={c.id === 'resume' ? 'se' : 'ne'} className="col-span-1 justify-self-end font-display text-h3" />
            {c.external && <span className="sr-only"> (opens in a new tab)</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
