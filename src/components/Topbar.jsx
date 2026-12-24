import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, Menu, Search, MapPin } from 'lucide-react';
import useDismiss from '../hooks/useDismiss';
import { useDemo } from '../context/DemoData';
import { areas } from '../data/mock';
import { links } from './Sidebar';

export default function Topbar({ onMenu, menuOpen }) {
  const { incidents, notices, markRead } = useDemo();
  const navigate = useNavigate();
  const [panel, setPanel] = useState(null); // 'area' | 'search' | 'notice' | 'profile'
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const close = useCallback(() => setPanel(null), []);
  const ref = useDismiss(!!panel, close);
  const toggle = (name) => setPanel((p) => (p === name ? null : name));
  const unread = notices.filter((n) => !n.read).length;

  const q = query.trim().toLowerCase();
  const results = q ? [
    ...incidents.filter((i) => `${i.id} ${i.type} ${i.area}`.toLowerCase().includes(q)).map((i) => ({ key: i.id, title: i.type, sub: `${i.id} · ${i.area}`, to: `/app/map?incident=${i.id}` })),
    ...areas.filter((a) => a.name.toLowerCase().includes(q)).map((a) => ({ key: a.name, title: a.name, sub: 'Water passport', to: `/app/passport?area=${encodeURIComponent(a.name)}` })),
    ...links.filter((l) => l.label.toLowerCase().includes(q)).map((l) => ({ key: l.to, title: l.label, sub: 'Page', to: l.to })),
  ].slice(0, 7) : [];

  function go(to) { setPanel(null); setQuery(''); navigate(to); }
  function onKeyDown(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, results.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    if (e.key === 'Enter' && results[active]) { e.preventDefault(); go(results[active].to); e.target.blur(); }
  }

  return (
    <header className="topbar" ref={ref}>
      <button type="button" className="icon-button mobile-menu" onClick={onMenu} aria-label="Open menu" aria-expanded={menuOpen} aria-controls="app-sidebar"><Menu size={20} /></button>
      <div className="topbar-group area-picker">
        <button type="button" className="location-pill" onClick={() => toggle('area')} aria-expanded={panel === 'area'}><MapPin size={15} /><span>Karachi, Pakistan</span><ChevronDown size={14} /></button>
        {panel === 'area' && (
          <div className="popover popover-left">
            <b>Jump to an area</b>
            {areas.map((a) => <button type="button" key={a.name} onClick={() => go(`/app/passport?area=${encodeURIComponent(a.name)}`)}>{a.name}<small>{a.score}/100</small></button>)}
          </div>
        )}
      </div>
      <div className="topbar-group top-search">
        <Search size={16} />
        <input value={query} placeholder="Search areas, reports, or incidents..." aria-label="Search" onFocus={() => setPanel('search')} onChange={(e) => { setQuery(e.target.value); setActive(0); setPanel('search'); }} onKeyDown={onKeyDown} />
        {panel === 'search' && q && (
          <div className="popover search-results">
            {results.length === 0 && <p>No matches for “{query}”.</p>}
            {results.map((r, i) => <button type="button" key={r.key} className={i === active ? 'highlight' : ''} onClick={() => go(r.to)}><span>{r.title}<small>{r.sub}</small></span></button>)}
          </div>
        )}
      </div>
      <div className="top-actions">
        <div className="topbar-group">
          <button type="button" className="icon-button notification-btn" onClick={() => toggle('notice')} aria-label={`Notifications, ${unread} unread`} aria-expanded={panel === 'notice'}><Bell size={18} />{unread > 0 && <i />}</button>
          {panel === 'notice' && (
            <div className="popover notification-pop">
              <div className="popover-head"><b>Notifications</b><button type="button" onClick={() => markRead()} disabled={!unread}>Mark all read</button></div>
              {notices.map((n) => <button type="button" key={n.id} className={n.read ? 'read' : 'unread'} onClick={() => { markRead(n.id); go(n.to); }}>{n.text}</button>)}
            </div>
          )}
        </div>
        <div className="topbar-group">
          <button type="button" className="profile-pill" onClick={() => toggle('profile')} aria-label="Account menu" aria-expanded={panel === 'profile'}><span className="avatar avatar-small">HM</span><span className="profile-name">Hasnain</span><ChevronDown size={14} /></button>
          {panel === 'profile' && (
            <div className="popover">
              <b>Hasnain M.</b>
              <Link to="/app/passport" onClick={close}>My water passport</Link>
              <Link to="/app/witness" onClick={close}>My contributions</Link>
              <button type="button" className="popover-action" onClick={() => { localStorage.removeItem('paani.demo.auth'); window.location.href = '/'; }}>Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
