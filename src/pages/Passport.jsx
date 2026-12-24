import { useSearchParams } from 'react-router-dom';
import { Droplet, Info, MapPin, ShieldCheck, TrendingDown, TrendingUp, Waves } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { areas, trendData } from '../data/mock';
import { useDemo } from '../context/DemoData';
import { Metric, PageHeading, Progress, SectionTitle, Select } from '../components/UI';

const headline = { Stable: 'Looking stable', Moderate: 'Moderately stable', 'At risk': 'Under pressure', Critical: 'Needs attention' };

export default function Passport() {
  const { incidents } = useDemo();
  const [params, setParams] = useSearchParams();
  const current = areas.find((a) => a.name === params.get('area')) || areas[0];
  const open = incidents.filter((i) => i.area.startsWith(current.name) && i.status !== 'Resolved').length;
  const series = trendData.map((d, i) => ({ day: d.day, score: current.trend[i] }));
  const Trend = current.change < 0 ? TrendingDown : TrendingUp;
  return (
    <>
      <PageHeading eyebrow="NEIGHBORHOOD WATER IDENTITY" title="Water passport" description="A simple, transparent snapshot of water conditions in your area." action={
        <Select icon={MapPin} aria-label="Select area" value={current.name} onChange={(e) => setParams({ area: e.target.value }, { replace: true })}>{areas.map((a) => <option key={a.name}>{a.name}</option>)}</Select>
      } />
      <section className="panel passport-hero">
        <div className="passport-score-wrap">
          <div className="score-dial passport-large-dial" style={{ '--value': current.score }}><div><strong>{current.score}</strong><small>OUT OF 100</small></div></div>
          <div>
            <span className="eyebrow">NEIGHBORHOOD HEALTH SCORE</span>
            <h2>{headline[current.status]}</h2>
            <p>{current.name} is currently showing {current.status.toLowerCase()} water conditions based on sample community signals.</p>
            <span className={`score-change ${current.change < 0 ? 'down' : ''}`}><Trend size={14} /> {current.change > 0 ? '+' : ''}{current.change} points this week</span>
          </div>
        </div>
        <div className="passport-score-details">
          {[['Supply consistency', current.supply], ['Community confidence', current.confidence], ['Incident resolution', current.resolution]].map(([label, value]) => (
            <div key={label}><div><span>{label}</span><b>{value}%</b></div><Progress value={value} label={label} /></div>
          ))}
        </div>
      </section>
      <div className="metrics-grid">
        <Metric label="Reports this month" value={String(current.reports)} note="Community-submitted reports" icon={Droplet} tone="blue" />
        <Metric label="Verified updates" value={String(current.verified)} note="Confirmed by nearby residents" icon={ShieldCheck} tone="green" />
        <Metric label="Average response" value={<>{current.response} <small>hrs</small></>} note="For reports in this area" icon={Waves} tone="orange" />
        <Metric label="Open incidents" value={String(open).padStart(2, '0')} note="Currently in this demo" icon={Info} tone="purple" />
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <SectionTitle title="Water health trend" sub="Neighborhood score over the past week (sample)" />
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 8, right: 16, left: -28, bottom: 0 }}>
                <defs><linearGradient id="passportFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#147d52" stopOpacity={0.18} /><stop offset="100%" stopColor="#147d52" stopOpacity={0} /></linearGradient></defs>
                <XAxis dataKey="day" axisLine={false} tickLine={false} interval={0} tick={{ fill: '#718078', fontSize: 11 }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#718078', fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="score" stroke="#147d52" strokeWidth={2.5} fill="url(#passportFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel">
          <SectionTitle title="How the score works" sub="Transparent, not a mystery number" />
          <div className="score-explain">
            {[['green', 'Supply consistency', 'Community check-ins and reported availability.', '40%'], ['amber', 'Incident activity', 'Open issues and recent water disruptions.', '35%'], ['blue', 'Community confidence', 'Number and quality of verified updates.', '25%']].map(([c, t, d, w]) => (
              <div key={t}><span className={`explain-dot ${c}-dot`} /><div><b>{t}</b><small>{d}</small></div><strong>{w}</strong></div>
            ))}
          </div>
          <div className="info-note"><Info size={15} /> Demo score for interface preview. Live scoring requires verified data sources.</div>
        </section>
      </div>
    </>
  );
}
