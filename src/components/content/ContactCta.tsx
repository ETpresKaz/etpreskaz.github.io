import { Section } from '@/components/layout/Section';
import { Arrow } from '@/components/ui/Arrow';
import { SmartLink } from '@/components/ui/SmartLink';
import { siteConfig } from '@/config/site';
import { homeContent } from '@/content/pages/home';
import { paths } from '@/lib/paths';

/** High-contrast closing call to action. Links to email when configured, else the Contact page. */
export function ContactCta({ number }: { number?: string }) {
  const copy = homeContent.contactCta;
  const href = siteConfig.email ? `mailto:${siteConfig.email}` : paths.contact;

  return (
    <Section theme="charcoal" labelledBy="contact-cta-title">
      <div className="grid grid-cols-12 gap-x-6 gap-y-10">
        <p className="label col-span-12 md:col-span-2">
          {number && <>({number}) </>}
          {copy.eyebrow}
        </p>
        <div className="col-span-12 md:col-span-10">
          <h2 id="contact-cta-title" className="max-w-[14ch] text-h1 uppercase">
            {copy.headline}
          </h2>
          <SmartLink
            href={href}
            className="group mt-10 inline-flex items-baseline gap-[0.25em] font-display text-display font-medium uppercase text-accent decoration-2 underline-offset-[0.12em] hover:underline md:mt-14"
          >
            {copy.action}
            <Arrow direction="ne" />
          </SmartLink>
        </div>
      </div>
    </Section>
  );
}
