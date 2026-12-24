import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import { DemoDataProvider } from './context/DemoData';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const LiveMap = lazy(() => import('./pages/LiveMap'));
const Report = lazy(() => import('./pages/Report'));
const Passport = lazy(() => import('./pages/Passport'));
const Tankers = lazy(() => import('./pages/Tankers'));
const Witness = lazy(() => import('./pages/Witness'));
const Radar = lazy(() => import('./pages/Radar'));
const Admin = lazy(() => import('./pages/Admin'));

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <DemoDataProvider>
      <Suspense fallback={<div className="page-loading">Loading…</div>}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/app" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="map" element={<LiveMap />} />
            <Route path="report" element={<Report />} />
            <Route path="passport" element={<Passport />} />
            <Route path="tankers" element={<Tankers />} />
            <Route path="witness" element={<Witness />} />
            <Route path="radar" element={<Radar />} />
            <Route path="admin" element={<Admin />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </DemoDataProvider>
  );
}
