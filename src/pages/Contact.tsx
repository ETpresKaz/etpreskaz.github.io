import { ContactLinks, getContactChannels } from '@/components/content/ContactLinks';
import { PageContainer } from '@/components/layout/PageContainer';
import { Arrow } from '@/components/ui/Arrow';
import { siteConfig } from '@/config/site';
import { contactContent } from '@/content/pages/contact';
import { paths } from '@/lib/paths';
import { Seo } from '@/lib/seo';

export default function Contact() {
  const hasChannels = getContactChannels().length > 0;
  const { email } = siteConfig;

  return (
    <>
      <Seo path={paths.contact} title="Contact" description={`Get in touch with ${siteConfig.name}.`} />

      <section aria-labelledby="contact-title">
      <PageContainer className="pt-16 pb-section md:pt-24">
        <p className="label flex items-center gap-3 animate-fade">
          <span aria-hidden="true" className="inline-block size-1.5 bg-accent" />
          Contact
        </p>
        <h1 id="contact-title" className="mt-8 max-w-[14ch] text-h1 uppercase animate-lift">
          {contactContent.headline}
        </h1>
        {email ? (
          <a
            href={`mailto:${email}`}
            className="group mt-8 inline-flex items-baseline gap-[0.25em] font-display text-display font-medium uppercase text-accent decoration-2 underline-offset-[0.12em] hover:underline md:mt-12"
          >
            {contactContent.action}
            <Arrow direction="ne" />
          </a>
        ) : (
          <p className="mt-8 font-display text-display font-medium uppercase text-accent md:mt-12">
            {contactContent.action}
          </p>
        )}

        <div className="mt-stack grid grid-cols-12 gap-x-6 gap-y-8">
          <p className="col-span-12 max-w-[44ch] text-body-lg text-ink-muted md:col-span-4">
            {!hasChannels ? contactContent.unconfigured : email ? contactContent.body : contactContent.bodyNoEmail}
          </p>
          <div className="col-span-12 md:col-span-8">
            <ContactLinks />
          </div>
        </div>
      </PageContainer>
      </section>
    </>
  );
}
