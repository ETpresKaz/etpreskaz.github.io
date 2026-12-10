import { ContactLinks, getContactChannels } from '@/components/content/ContactLinks';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageTitle } from '@/components/layout/PageTitle';
import { siteConfig } from '@/config/site';
import { contactContent } from '@/content/pages/contact';
import { paths } from '@/lib/paths';
import { Seo } from '@/lib/seo';

export default function Contact() {
  const { email } = siteConfig;
  const hasChannels = getContactChannels().length > 0;

  return (
    <>
      <Seo path={paths.contact} title="Contact" description={`Get in touch with ${siteConfig.name}.`} />
      <PageContainer className="pb-section">
        <PageTitle>{contactContent.headline}</PageTitle>
        <p className="mt-6 max-w-[40ch] text-lead md:mt-8">
          {!hasChannels ? contactContent.unconfigured : email ? contactContent.body : contactContent.bodyNoEmail}
        </p>
        {email && (
          <p className="mt-10 font-display text-h2 break-all md:mt-14">
            <a href={`mailto:${email}`} className="link">
              {email}
            </a>
          </p>
        )}
        <ContactLinks include={['github', 'linkedin', 'resume']} className="mt-10 md:mt-14" />
      </PageContainer>
    </>
  );
}
