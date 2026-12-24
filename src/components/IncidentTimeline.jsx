import Modal from './Modal';
import { STATUSES } from '../data/mock';

export default function IncidentTimeline({ incident, onClose }) {
  const stage = STATUSES.indexOf(incident.status);
  const steps = [
    { title: 'Report received', note: `${incident.time} · ${incident.area}`, done: true },
    { title: 'Community confirmations', note: `${incident.reports} ${incident.reports === 1 ? 'resident' : 'residents'} confirmed`, done: incident.reports > 1 },
    { title: 'Under review', note: 'Location and details checked', done: stage >= 1 },
    { title: 'Repair in progress', note: 'Field team assigned', done: stage >= 2 },
    { title: 'Resolved', note: incident.updatedAt && stage === 3 ? `Marked resolved at ${incident.updatedAt}` : 'Fix verified by the community', done: stage === 3 },
  ];
  return (
    <Modal eyebrow={`${incident.id} · DEMO TIMELINE`} title={`${incident.type} timeline`} onClose={onClose}>
      <ol className="timeline">
        {steps.map((s) => <li key={s.title} className={s.done ? 'done' : ''}><b>{s.title}</b><small>{s.done ? s.note : 'Pending'}</small></li>)}
      </ol>
      <p className="info-note">Current status: {incident.status}. Sample history for this prototype, not an official repair record.</p>
    </Modal>
  );
}
