const WEBRING = 'https://ring.purduehackers.com';

/**
 * Purdue Hackers webring: previous, the club's logo (to the ring's index), next.
 * The ring works out which site a click came from using the referrer, so these links
 * must stay plain: no target and no rel="noreferrer". The ring requires them to be
 * visible on the homepage.
 */
export function Webring({ className }: { className?: string }) {
  const link = 'inline-flex items-center text-cobalt transition-colors hover:text-ink';
  return (
    <nav aria-label="Purdue Hackers webring" className={className}>
      <ul className="flex items-center gap-x-3 text-body">
        <li>
          <a href={`${WEBRING}/previous`} referrerPolicy="origin" aria-label="Previous site in the Purdue Hackers webring" className={link}>
            ←
          </a>
        </li>
        <li>
          <a href={`${WEBRING}/`} referrerPolicy="origin" aria-label="Purdue Hackers webring" className={link}>
            {/* The webring's logo, drawn in the site's colour. */}
            <svg viewBox="0 0 31 31" aria-hidden="true" className="size-5 fill-current">
              <rect y="20.6667" width="10.3333" height="10.3333" />
              <path d="M20.6667 10.3333V0H10.3333V10.3333V20.6667H20.6667V31H31V20.6667V10.3333H20.6667Z" />
            </svg>
          </a>
        </li>
        <li>
          <a href={`${WEBRING}/next`} referrerPolicy="origin" aria-label="Next site in the Purdue Hackers webring" className={link}>
            →
          </a>
        </li>
      </ul>
    </nav>
  );
}
