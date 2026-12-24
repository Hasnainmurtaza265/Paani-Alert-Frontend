import { useEffect, useRef, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, Map, Camera, Fingerprint, Truck, Users, Activity, Settings, ShieldCheck, X, PanelLeftClose, PanelLeftOpen, Droplet } from 'lucide-react';
import Logo from './Logo';
import Modal from './Modal';
import { Button } from './UI';

export const links = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/map', label: 'Intelligence map', icon: Map },
  { to: '/app/report', label: 'Report an issue', icon: Camera },
  { to: '/app/passport', label: 'Water passport', icon: Fingerprint },
  { to: '/app/tankers', label: 'Tanker network', icon: Truck },
  { to: '/app/witness', label: 'Water witness', icon: Users },
  { to: '/app/radar', label: 'Stress radar', icon: Activity },
  { to: '/app/admin', label: 'Admin console', icon: ShieldCheck },
];

export default function Sidebar({ open, mobile, collapsed, onClose, onToggle }) {
  const [settings, setSettings] = useState(false);
  const closeButton = useRef(null);
  useEffect(() => { if (open) closeButton.current?.focus(); }, [open]);
  return (
    <>
      <div className={`sidebar-backdrop ${open ? 'show' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside id="app-sidebar" className={`sidebar ${open ? 'sidebar-open' : ''}`} aria-label="Sidebar">
        <div className="sidebar-top">
          <Link to="/" onClick={onClose} title="Back to home page"><Logo /></Link>
          {mobile
            ? <button type="button" ref={closeButton} className="icon-button sidebar-close" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
            : <button type="button" className="icon-button sidebar-collapse" onClick={onToggle} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!collapsed} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</button>}
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose} title={collapsed ? label : undefined} aria-label={label} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
              <Icon size={18} /><span>{label}</span>{to === '/app/report' && <span className="nav-plus" aria-hidden="true">+</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <div className="promo-icon"><Droplet size={15} /></div>
            <strong>Every drop matters.</strong>
            <p>Small reports can make a big difference across Karachi.</p>
            <Link to="/app/report" onClick={onClose}>Make a report <span>↗</span></Link>
          </div>
          <div className="side-user">
            <div className="avatar">HM</div>
            <div><strong>Hasnain M.</strong><small>Community member</small></div>
            <button type="button" className="user-settings" onClick={() => setSettings(true)} aria-label="Settings" title="Settings"><Settings size={16} /></button>
          </div>
        </div>
      </aside>
      {settings && (
        <Modal eyebrow="PREFERENCES" title="Settings" onClose={() => setSettings(false)}>
          {!mobile && <label className="check-row"><input type="checkbox" checked={collapsed} onChange={onToggle} /> Keep the sidebar collapsed on this device</label>}
          <p className="info-note">Demo account. Reports, votes and requests are held in memory only.</p>
          <div className="modal-actions"><Button variant="outline" onClick={() => window.location.reload()}>Reset demo data</Button><Button onClick={() => setSettings(false)}>Done</Button></div>
        </Modal>
      )}
    </>
  );
}
