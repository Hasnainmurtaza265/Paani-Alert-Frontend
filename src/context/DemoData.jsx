// In-memory demo store. Nothing here talks to a server; a page reload restores the sample data.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { incidents as seedIncidents, locations } from '../data/mock';

const Ctx = createContext(null);
export const useDemo = () => useContext(Ctx);

const seedWitness = [
  { id: 1, kind: 'Water available', area: 'Gulshan-e-Iqbal · Block 7', time: '2 min ago', count: 8 },
  { id: 2, kind: 'Low water pressure', area: 'North Nazimabad · Block H', time: '8 min ago', count: 5 },
  { id: 3, kind: 'No water supply', area: 'Korangi · Sector 31', time: '14 min ago', count: 11 },
];
const seedTankers = [{ id: 'PA-TK-7845', area: 'Gulshan-e-Iqbal, Block 7', size: '1,000 litres', requestedAt: '9:12 AM' }];
const seedNotices = [
  { id: 'n1', text: 'New community confirmation in Gulshan-e-Iqbal.', to: '/app/map?incident=PA-2048', read: false },
  { id: 'n2', text: 'Your report PA-2047 is being reviewed.', to: '/app/map?incident=PA-2047', read: false },
];
const clock = () => new Date().toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit' });

export function DemoDataProvider({ children }) {
  const [incidents, setIncidents] = useState(seedIncidents);
  const [witness, setWitness] = useState(seedWitness);
  const [votes, setVotes] = useState({});
  const [checkIns, setCheckIns] = useState(0);
  const [tankers, setTankers] = useState(seedTankers);
  const [notices, setNotices] = useState(seedNotices);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((text, to) => setNotices((n) => [{ id: `n${Date.now()}`, text, to, read: false }, ...n].slice(0, 8)), []);

  function addIncident({ type, area, description, coords, photo }) {
    const id = `PA-${Math.max(...incidents.map((i) => Number(i.id.slice(3)))) + 1}`;
    const item = { id, type, area, description: description || 'No description provided.', status: 'Open', priority: 'Medium', time: 'Just now', reports: 1, pos: coords || locations[area], photo };
    setIncidents((list) => [item, ...list]);
    notify(`Demo report ${id} added to this session.`, `/app/map?incident=${id}`);
    return id;
  }
  function setStatus(id, status) {
    setIncidents((list) => list.map((i) => (i.id === id ? { ...i, status, updatedAt: clock() } : i)));
    setToast(`${id} marked “${status}” (demo only)`);
  }
  function addCheckIn(kind, area) {
    setWitness((list) => [{ id: Date.now(), kind, area, time: 'Just now', count: 1, mine: true }, ...list]);
    setCheckIns((n) => n + 1);
    setToast('Check-in added to the demo feed');
  }
  function requestTanker({ area, size, phone }) {
    const id = `PA-TK-${7845 + tankers.length}`;
    setTankers((list) => [{ id, area, size, phone, requestedAt: clock() }, ...list]);
    notify(`Demo tanker request ${id} is in the queue.`, '/app/tankers');
    setToast(`Demo request ${id} created. No tanker was booked.`);
  }
  function cancelTanker(id) {
    setTankers((list) => list.filter((t) => t.id !== id));
    setToast(`Demo request ${id} cancelled`);
  }
  const vote = (id, value) => setVotes((v) => ({ ...v, [id]: v[id] === value ? undefined : value }));
  const markRead = (id) => setNotices((n) => n.map((x) => (!id || x.id === id ? { ...x, read: true } : x)));

  return (
    <Ctx.Provider value={{ incidents, addIncident, setStatus, witness, votes, vote, checkIns, addCheckIn, tankers, requestTanker, cancelTanker, notices, markRead, setToast }}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
      </div>
    </Ctx.Provider>
  );
}
