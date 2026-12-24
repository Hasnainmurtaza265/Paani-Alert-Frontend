import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { CountUp, SpotlightCard } from './ReactBits';

export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action && <div className="heading-action">{action}</div>}</div>;
}
export function Button({ children, variant = 'primary', className = '', type = 'button', ...props }) {
  return <button type={type} className={`button button-${variant} ${className}`} {...props}>{children}</button>;
}
const tones = {
  warning: ['in progress', 'under review', 'in queue', 'medium', 'moderate', 'elevated', 'elevated risk', 'at risk', 'busy'],
  success: ['resolved', 'stable', 'delivered', 'available', 'verified', 'low'],
  danger: ['critical', 'high', 'open'],
};
export function Status({ children }) {
  const value = String(children).toLowerCase();
  const tone = Object.keys(tones).find((t) => tones[t].includes(value)) || 'neutral';
  return <span className={`status status-${tone}`}><i />{children}</span>;
}
export function Metric({ label, value, change, icon: Icon, tone = 'green', note, trend = false }) {
  return (
    <SpotlightCard className="metric-card">
      <div className="metric-top"><span>{label}</span><span className={`metric-icon tone-${tone}`}><Icon size={17} /></span></div>
      <div className="metric-value">{/^[1-9]\d*$/.test(String(value)) ? <CountUp value={Number(value)} /> : value}</div>
      <div className="metric-foot">{change && <span className="metric-change">{trend && <ArrowUpRight size={13} />}{change}</span>}{note && <span>{note}</span>}</div>
    </SpotlightCard>
  );
}
export function SectionTitle({ title, sub, action }) {
  return <div className="section-title"><div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>{action}</div>;
}
export function Progress({ value, color = 'green', label }) {
  return <div className="progress-track" role="progressbar" aria-label={label || 'Progress'} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}><span className={`progress-fill fill-${color}`} style={{ width: `${value}%` }} /></div>;
}
export function Select({ icon: Icon, error, children, ...props }) {
  return <div className={`select-wrap ${error ? 'invalid' : ''}`}>{Icon && <Icon size={16} />}<select aria-invalid={!!error} {...props}>{children}</select><ChevronDown size={15} /></div>;
}
