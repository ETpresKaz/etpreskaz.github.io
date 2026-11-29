import { Route, Routes } from 'react-router';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { notFoundPage, routeComponents } from '@/routes';

/** Route tree shared by the browser entry and the prerenderer. The router itself is provided by each entry. */
export function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        {routeComponents.map(({ pattern, Component }) => (
          <Route key={pattern} path={pattern} element={<Component />} />
        ))}
        <Route path="*" element={<notFoundPage.Component />} />
      </Route>
    </Routes>
  );
}
