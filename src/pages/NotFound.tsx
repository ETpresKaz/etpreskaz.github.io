import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { TextLink } from '@/components/ui/TextLink';
import { siteConfig } from '@/config/site';
import { Seo } from '@/lib/seo';

export default function NotFound() {
  return (
    <>
      <Seo path="/404/" title="Page not found" description="The requested page could not be found." noindex />
      <PageContainer className="flex min-h-[70svh] flex-col justify-center py-section">
        <p className="label">Error — 404</p>
        <h1 className="mt-6 text-display uppercase">
          Off the
          <br />
          drawing<span className="text-accent">.</span>
        </h1>
        <p className="mt-8 max-w-[44ch] text-body-lg text-ink-muted">
          This page doesn’t exist or has moved. Everything else is a click away.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Button href="/" arrow="w">
            Back to home
          </Button>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {siteConfig.navigation.map((item) => (
              <li key={item.href}>
                <TextLink href={item.href} className="text-small uppercase tracking-[0.08em]">
                  {item.label}
                </TextLink>
              </li>
            ))}
          </ul>
        </div>
      </PageContainer>
    </>
  );
}
