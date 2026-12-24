import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CheckCircle2, Droplet, MapPin, Plus, Truck, Users, CloudSun } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { areas, trendData } from '../data/mock';
import { useDemo } from '../context/DemoData';
import { Metric, PageHeading, Progress, SectionTitle, Status } from '../components/UI';

export default function Dashboard() {
  const { incidents, tankers } = useDemo();
  const now = new Date();
  const date = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const active = incidents.filter((i) => i.status !== 'Resolved').length;
  const home = areas[0];
  return (
    <>
      <PageHeading eyebrow={date} title={`${greeting}, Hasnain`} description="Here's what's happening with water across Karachi today." action={<Link to="/app/report" className="button button-primary"><Plus size={17} /> New report</Link>} />
      <div className="dashboard-hero">
        <div className="hero-status">
          <div className="status-topline"><span className="live-indicator" /> CITY WATER PULSE <span className="weather"><CloudSun size={17} /> 29° <small>Sample weather</small></span></div>
          <div className="pulse-content">
            <div>
              <div className="pulse-label">Karachi water health</div>
              <div className="pulse-score">78<span>/100</span></div>
              <div className="pulse-foot"><span className="pulse-up"><ArrowUpRight size={14} /> 5.2%</span> compared with last week</div>
            </div>
            <div className="pulse-ring"><div><strong>78</strong><small>HEALTH</small></div></div>
          </div>
          <div className="pulse-progress"><Progress value={78} label="City water health" /></div>
          <div className="pulse-caption"><span>City conditions are generally stable</span><span>Demo data</span></div>
        </div>
        <div className="hero-photo">
          <div className="photo-overlay"><span>NEIGHBORHOOD SPOTLIGHT</span><b>Every drop tells<br />a local story.</b><Link to="/app/map">Explore Karachi map <ArrowUpRight size={14} /></Link></div>
        </div>
      </div>
      <div className="metrics-grid">
        <Metric label="Active incidents" value={String(active)} change="Open in this demo" icon={Droplet} tone="blue" />
        <Metric label="Tanker requests" value={String(tankers.length).padStart(2, '0')} change="Your queue" icon={Truck} tone="orange" />
        <Metric label="Resolved today" value="89%" change="12 reports" icon={CheckCircle2} tone="green" />
        <Metric label="Community reports" value="12.4k" change="8.4%" note="vs. last week" trend icon={Users} tone="purple" />
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <SectionTitle title="Recent incident activity" sub="Latest updates from Karachi neighborhoods" action={<Link className="panel-link" to="/app/map">View all <ArrowRight size={14} /></Link>} />
          <div className="incident-list">
            {incidents.slice(0, 4).map((item) => (
              <Link className="incident-row" key={item.id} to={`/app/map?incident=${item.id}`}>
                <span className={`incident-symbol priority-${item.status === 'Resolved' ? 'done' : item.priority.toLowerCase()}`}><Droplet size={16} /></span>
                <span className="incident-info"><b>{item.type}</b><small><MapPin size={12} />{item.area}</small></span>
                <span className="incident-meta"><small>{item.time}</small><Status>{item.status}</Status></span>
              </Link>
            ))}
          </div>
        </section>
        <section className="panel">
          <SectionTitle title="Area water passport" sub="Gulshan-e-Iqbal · Block 7" action={<Link className="arrow-circle" to="/app/passport" aria-label="Open water passport"><ArrowUpRight size={16} /></Link>} />
          <div className="passport-mini-body">
            <div className="score-dial" style={{ '--value': home.score }}><div><strong>{home.score}</strong><small>/100</small></div></div>
            <div><b>Moderately stable</b><p>Supply is mostly consistent, with a few active reports nearby.</p><span className="passport-trend"><ArrowUpRight size={13} /> {home.change} points this week</span></div>
          </div>
          <div className="passport-line"><div><span>Supply consistency</span><b>{home.supply}%</b></div><Progress value={home.supply} /></div>
        </section>
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <SectionTitle title="Reports & resolutions" sub="Activity over the last 7 days" action={<span className="chart-legend"><i /> Reports <i className="legend-muted" /> Resolved</span>} />
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 16, left: 16, bottom: 0 }}>
                <defs><linearGradient id="reportsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#147d52" stopOpacity={0.18} /><stop offset="100%" stopColor="#147d52" stopOpacity={0} /></linearGradient></defs>
                <XAxis dataKey="day" axisLine={false} tickLine={false} interval={0} tick={{ fill: '#718078', fontSize: 11 }} />
                <Tooltip contentStyle={{ border: '1px solid #e5ebe7', borderRadius: 10, fontSize: 12 }} />
                <Area type="monotone" dataKey="reports" stroke="#147d52" strokeWidth={2.5} fill="url(#reportsFill)" />
                <Area type="monotone" dataKey="resolved" stroke="#a9c7b8" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel">
          <SectionTitle title="Neighborhood snapshot" sub="Water health by area" action={<Link className="panel-link" to="/app/radar">View radar <ArrowRight size={14} /></Link>} />
          <div className="area-list">
            {areas.slice(0, 4).map((a) => (
              <Link className="area-row" key={a.name} to={`/app/passport?area=${encodeURIComponent(a.name)}`}>
                <span className="area-name"><span>{a.name}</span><b>{a.score}</b></span>
                <Progress value={a.score} color={a.score < 50 ? 'red' : a.score < 65 ? 'amber' : 'green'} />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
