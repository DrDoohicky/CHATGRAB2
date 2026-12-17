import {lazy, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import PublicPortal from './PublicPortal';
import {isPublicPortal} from './portal-route';
import './index.css';

const ContinuityLab = lazy(() => import('./ContinuityLab'));
const App = lazy(() => import('./App.tsx'));
createRoot(document.getElementById('root')!).render(window.location.pathname.replace(/\/$/,'') === '/lab' ? <Suspense fallback={<p role="status">Opening Continuity Lab…</p>}><ContinuityLab /></Suspense> : isPublicPortal(window.location)
  ? <PublicPortal />
  : <Suspense fallback={<p role="status">Opening ChatGrab…</p>}><App /></Suspense>);
