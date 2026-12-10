import { Link } from 'react-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageTitle } from '@/components/layout/PageTitle';
import { siteConfig } from '@/config/site';
import { Seo } from '@/lib/seo';

export default function NotFound() {
  return (
    <>
      <Seo path="/404/" title="Page not found" description="The requested page could not be found." noindex />
      <PageContainer className="min-h-[50svh] pb-section">
        <PageTitle>Page not found</PageTitle>
        <p className="mt-6 max-w-[44ch] text-lead">This page doesn’t exist or has moved.</p>
        <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-body">
          <li>
            <Link to="/" className="link">
              Home
            </Link>
          </li>
          {siteConfig.navigation.map((item) => (
            <li key={item.href}>
              <Link to={item.href} className="link">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </PageContainer>
    </>
  );
}
