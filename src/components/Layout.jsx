import { Suspense, useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const KEY = 'paani.sidebar.collapsed';
const read = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
const MOBILE = '(max-width: 900px)';

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(read);
  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE).matches);
  const { pathname } = useLocation();
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => { try { localStorage.setItem(KEY, collapsed ? '1' : '0'); } catch { /* storage unavailable */ } }, [collapsed]);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE);
    const onChange = () => { setMobile(mq.matches); setOpen(false); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  useEffect(close, [pathname, close]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('no-scroll');
    return () => { document.removeEventListener('keydown', onKey); document.body.classList.remove('no-scroll'); };
  }, [open, close]);

  return (
    <div className={`app-shell ${collapsed && !mobile ? 'is-collapsed' : ''}`}>
      <Sidebar open={open} mobile={mobile} collapsed={collapsed && !mobile} onClose={close} onToggle={() => setCollapsed((c) => !c)} />
      <div className="app-main">
        <Topbar menuOpen={open} onMenu={() => setOpen(true)} />
        <main className="workspace"><Suspense fallback={<div className="page-loading">Loading…</div>}><Outlet /></Suspense></main>
      </div>
    </div>
  );
}
