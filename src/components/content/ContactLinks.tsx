import { siteConfig, type SiteConfig } from '@/config/site';
import { cn, getResumeUrl } from '@/lib/utils';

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
  include?: ContactChannel['id'][];
  className?: string;
}

/** Contact channels as ruled rows: the service on the left, the handle on the right. */
export function ContactLinks({ include, className }: ContactLinksProps) {
  const channels = getContactChannels().filter((c) => !include || include.includes(c.id));
  if (!channels.length) return null;

  return (
    <ul className={cn('border-t-[3px] border-cobalt', className)}>
      {channels.map((c) => (
        <li key={c.id} className="border-b border-rule">
          <a
            href={c.href}
            className="group grid gap-x-6 gap-y-1 py-5 focus-visible:outline-offset-2 sm:grid-cols-12 sm:items-baseline"
            {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            {...(c.id === 'resume' ? { download: true } : {})}
          >
            <span className="font-display text-h3 uppercase decoration-2 underline-offset-[0.1em] group-hover:text-cobalt group-hover:underline group-focus-visible:text-cobalt group-focus-visible:underline sm:col-span-4">
              {c.label}
            </span>
            <span className="text-body text-muted sm:col-span-8">{c.value}</span>
            {c.external && <span className="sr-only"> (opens in a new tab)</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
