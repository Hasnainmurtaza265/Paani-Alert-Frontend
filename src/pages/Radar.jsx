import { useState } from 'react';
import { Activity, AlertTriangle, Droplet, Info, Waves } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { radarPeriods, trendData } from '../data/mock';
import { Metric, PageHeading, SectionTitle, Select, Status } from '../components/UI';

const levelOf = (v) => (v >= 65 ? 'High' : v >= 35 ? 'Moderate' : 'Low');
const colorOf = (v) => (v >= 75 ? '#dc7864' : v >= 65 ? '#e99a70' : v >= 50 ? '#efc27a' : v >= 35 ? '#e8e2a0' : v >= 25 ? '#c3e0c3' : '#dcefe0');

export default function Radar() {
  const [period, setPeriod] = useState('Next 7 days');
  const [level, setLevel] = useState('All');
  const [cell, setCell] = useState(null);
  const data = radarPeriods[period];
  const ranked = Object.entries(data.rows).map(([name, values]) => ({ name, values, peak: Math.max(...values) })).sort((a, b) => b.peak - a.peak);
  const visible = ranked.filter((r) => level === 'All' || levelOf(r.peak) === level);
  const count = (l) => ranked.filter((r) => levelOf(r.peak) === l).length;
  const top = ranked[0];
  const picked = cell && visible.find((r) => r.name === cell.name);
  return (
    <>
      <PageHeading eyebrow="EARLY WARNING & AREA SIGNALS" title="Water stress radar" description="Understand where water pressure may be building across Karachi." action={
        <div className="radar-filters">
          <Select aria-label="Forecast period" value={period} onChange={(e) => { setPeriod(e.target.value); setCell(null); }}>{Object.keys(radarPeriods).map((p) => <option key={p}>{p}</option>)}</Select>
          <Select aria-label="Stress level" value={level} onChange={(e) => { setLevel(e.target.value); setCell(null); }}>{['All', 'High', 'Moderate', 'Low'].map((l) => <option key={l} value={l}>{l === 'All' ? 'All levels' : `${l} stress`}</option>)}</Select>
        </div>
      } />
      <div className="radar-alert">
        <div className="alert-icon"><AlertTriangle size={20} /></div>
        <div><span className="eyebrow">AREA TO WATCH · DEMO SIGNAL</span><h3>{top.name} is showing elevated stress signals.</h3><p>Sample stress index peaks at {top.peak}/100 for {period.toLowerCase()}. This is an illustrative alert, not an official forecast.</p></div>
        <Status>Elevated risk</Status>
      </div>
      <div className="metrics-grid">
        <Metric label="Areas to watch" value={String(count('High')).padStart(2, '0')} change="High stress" icon={AlertTriangle} tone="orange" />
        <Metric label="Community shortage reports" value="37" change="Last 24 hours" icon={Droplet} tone="blue" />
        <Metric label="Areas stable" value={String(count('Low')).padStart(2, '0')} change="Low stress, demo signals" icon={Waves} tone="green" />
        <Metric label="Signal confidence" value={`${data.confidence}%`} change="Falls with longer periods" icon={Activity} tone="purple" />
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <SectionTitle title="Karachi water stress overview" sub="Illustrative neighborhood risk grid · not live sensor data" />
          {visible.length === 0 ? <div className="empty-state">No areas at this stress level for {period.toLowerCase()}.</div> : (
            <div className="heatmap">
              <div className="heatmap-row heatmap-header"><span />{data.slices.map((s) => <span key={s}>{s}</span>)}</div>
              {visible.map((r) => (
                <div className="heatmap-row" key={r.name}>
                  <span className="heatmap-label">{r.name}</span>
                  {r.values.map((v, i) => <button type="button" key={data.slices[i]} style={{ background: colorOf(v) }} className={cell?.name === r.name && cell.i === i ? 'chosen' : ''} onClick={() => setCell({ name: r.name, i })} aria-label={`${r.name}, ${data.slices[i]}: ${levelOf(v)} stress, ${v} of 100`}>{v}</button>)}
                </div>
              ))}
            </div>
          )}
          <p className="heatmap-detail">{picked ? <><b>{picked.name}</b> · {data.slices[cell.i]} · stress index {picked.values[cell.i]}/100 ({levelOf(picked.values[cell.i])})</> : 'Select a cell for details.'}</p>
          <div className="heatmap-foot"><span><i className="legend-green" /> Low (under 35)</span><span><i className="legend-amber" /> Moderate (35–64)</span><span><i className="legend-red" /> High (65+)</span></div>
        </section>
        <section className="panel">
          <SectionTitle title="Priority areas" sub="Highest sample stress first" />
          <div className="risk-list">
            {visible.length === 0 && <div className="empty-state">Nothing to show.</div>}
            {visible.slice(0, 5).map((r) => <div className="risk-row" key={r.name}><div><b>{r.name}</b><small>Peak stress index {r.peak}/100</small></div><Status>{r.peak >= 75 ? 'Critical' : r.peak >= 65 ? 'Elevated' : r.peak >= 35 ? 'Moderate' : 'Stable'}</Status></div>)}
          </div>
        </section>
      </div>
      <section className="panel">
        <SectionTitle title="Shortage reports over time" sub="Community-reported trend · last 7 days (sample)" action={<span className="chart-legend"><i className="legend-amber" /> Reports</span>} />
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 8, right: 16, left: -28, bottom: 0 }}>
              <defs><linearGradient id="radarFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#d78a45" stopOpacity={0.2} /><stop offset="100%" stopColor="#d78a45" stopOpacity={0} /></linearGradient></defs>
              <XAxis dataKey="day" axisLine={false} tickLine={false} interval={0} tick={{ fill: '#718078', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#718078', fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="reports" stroke="#d78a45" strokeWidth={2.5} fill="url(#radarFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="info-note"><Info size={15} /> Predictive alerts need verified historical supply data and reliable data partnerships before production use.</div>
      </section>
    </>
  );
}
