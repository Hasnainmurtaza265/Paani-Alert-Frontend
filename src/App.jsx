import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import { DemoDataProvider } from './context/DemoData';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const LiveMap = lazy(() => import('./pages/LiveMap'));
const Report = lazy(() => import('./pages/Report'));
const Passport = lazy(() => import('./pages/Passport'));
const Tankers = lazy(() => import('./pages/Tankers'));
const Witness = lazy(() => import('./pages/Witness'));
const Radar = lazy(() => import('./pages/Radar'));

function ProtectedLayout() {
  const authenticated = localStorage.getItem('paani.demo.auth') === '1';
  return authenticated ? <Layout /> : <Navigate to="/login" replace />;
}

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <DemoDataProvider>
      <Suspense fallback={<div className="page-loading">Loading…</div>}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/app" element={<ProtectedLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="map" element={<LiveMap />} />
            <Route path="report" element={<Report />} />
            <Route path="passport" element={<Passport />} />
            <Route path="tankers" element={<Tankers />} />
            <Route path="witness" element={<Witness />} />
            <Route path="radar" element={<Radar />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </DemoDataProvider>
  );
}
