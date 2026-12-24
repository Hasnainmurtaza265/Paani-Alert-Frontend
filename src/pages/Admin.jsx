import { useState } from 'react';
import { Check, Download, Filter, Search, ShieldCheck, Users } from 'lucide-react';
import { STATUSES } from '../data/mock';
import { useDemo } from '../context/DemoData';
import IncidentTimeline from '../components/IncidentTimeline';
import { Button, Metric, PageHeading, SectionTitle, Select, Status } from '../components/UI';

export default function Admin() {
  const { incidents, setStatus, setToast } = useDemo();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [priority, setPriority] = useState('All');
  const [openId, setOpenId] = useState(null);
  const filtered = incidents.filter((r) => (filter === 'All' || r.status === filter) && (priority === 'All' || r.priority === priority) && `${r.type} ${r.area} ${r.id}`.toLowerCase().includes(search.trim().toLowerCase()));
  const resolved = incidents.filter((i) => i.status === 'Resolved').length;
  const opened = incidents.find((i) => i.id === openId);

  function exportCsv() {
    const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const rows = [['ID', 'Type', 'Location', 'Reported', 'Priority', 'Status'], ...filtered.map((r) => [r.id, r.type, r.area, r.time, r.priority, r.status])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'paani-alert-demo-incidents.csv' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    setToast(`Exported ${filtered.length} demo rows to CSV`);
  }

  return (
    <>
      <PageHeading eyebrow="OPERATIONS & OVERSIGHT" title="Admin console" description="Review incoming reports, coordinate responses, and keep incident records up to date." action={<Button variant="outline" onClick={exportCsv} disabled={!filtered.length}><Download size={16} /> Export view</Button>} />
      <div className="metrics-grid">
        <Metric label="Total reports" value={String(incidents.length)} change="Demo records" icon={ShieldCheck} tone="blue" />
        <Metric label="Awaiting review" value={String(incidents.filter((i) => i.status === 'Open' || i.status === 'Under review').length)} change="Open or under review" icon={Filter} tone="orange" />
        <Metric label="Resolved reports" value={String(resolved)} change={`${Math.round((resolved / incidents.length) * 100)}% resolution`} icon={Check} tone="green" />
        <Metric label="Field teams active" value="12" change="Across service areas" icon={Users} tone="purple" />
      </div>
      <section className="panel">
        <SectionTitle title="Incident management" sub="Review and update community reports" action={<span className="live-label"><i /> DEMO DATA</span>} />
        <div className="table-tools">
          <div className="table-search"><Search size={15} /><input aria-label="Search incidents" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search incidents..." /></div>
          <div className="table-filters" role="group" aria-label="Filter by status">{['All', ...STATUSES].map((f) => <button type="button" key={f} aria-pressed={filter === f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>{f}</button>)}</div>
          <Select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)}>{['All', 'High', 'Medium', 'Low'].map((p) => <option key={p} value={p}>{p === 'All' ? 'All priorities' : `${p} priority`}</option>)}</Select>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>INCIDENT</th><th>LOCATION</th><th>REPORTED</th><th>PRIORITY</th><th>STATUS</th><th>ACTION</th></tr></thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td data-label="Incident"><button type="button" className="row-title" onClick={() => setOpenId(r.id)}><b>{r.type}</b><small>{r.id} · timeline</small></button></td>
                  <td data-label="Location">{r.area}</td>
                  <td data-label="Reported">{r.time}</td>
                  <td data-label="Priority"><Status>{r.priority}</Status></td>
                  <td data-label="Status"><select className={`status-select status-${r.status === 'Resolved' ? 'success' : r.status === 'Open' ? 'danger' : 'warning'}`} aria-label={`Status of ${r.id}`} value={r.status} onChange={(e) => setStatus(r.id, e.target.value)}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td>
                  <td data-label="Action"><button type="button" className="table-action" onClick={() => setStatus(r.id, r.status === 'Resolved' ? 'Open' : 'Resolved')}>{r.status === 'Resolved' ? 'Reopen' : 'Mark resolved'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty-state">No incidents match your search.</div>}
        </div>
        <div className="table-foot"><span>Showing {filtered.length} of {incidents.length} demo incidents</span><span>Changes are local to this browser session</span></div>
      </section>
      <div className="dashboard-grid">
        <section className="panel">
          <SectionTitle title="Response workflow" sub="Suggested operating process" />
          <div className="workflow-list">
            {[['01', 'Review incoming report', 'Check location, photo, and community confirmations.'], ['02', 'Assign a field team', 'Route the verified issue to the relevant authority.'], ['03', 'Verify resolution', 'Attach repair evidence and request community confirmation.']].map(([n, t, d]) => <div key={n}><span>{n}</span><b>{t}</b><small>{d}</small></div>)}
          </div>
        </section>
        <section className="panel"><SectionTitle title="Operational note" /><div className="info-note"><ShieldCheck size={17} /> Admin actions in this prototype only update local sample data. Role permissions, audit logs, and server-side workflows will be connected with the backend later.</div></section>
      </div>
      {opened && <IncidentTimeline incident={opened} onClose={() => setOpenId(null)} />}
    </>
  );
}
