import {lazy, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import PublicPortal from './PublicPortal';
import {isPublicPortal} from './portal-route';
import './index.css';

const App = lazy(() => import('./App.tsx'));
createRoot(document.getElementById('root')!).render(isPublicPortal(window.location)
  ? <PublicPortal />
  : <Suspense fallback={<p role="status">Opening ChatGrab…</p>}><App /></Suspense>);
