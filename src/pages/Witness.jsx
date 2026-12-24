import { useState } from 'react';
import { CheckCircle2, Clock3, Droplet, MapPin, ShieldCheck, ThumbsDown, ThumbsUp, Users } from 'lucide-react';
import Modal from '../components/Modal';
import { useDemo } from '../context/DemoData';
import { Button, Metric, PageHeading, Progress, SectionTitle, Select, Status } from '../components/UI';

const KINDS = ['Water available', 'Low water pressure', 'No water supply'];
const AREAS = ['Gulshan-e-Iqbal · Block 7', 'North Nazimabad · Block H', 'Korangi · Sector 31', 'DHA · Phase 5', 'Saddar · Preedy Street'];

function CheckIn({ onClose }) {
  const { addCheckIn } = useDemo();
  const [kind, setKind] = useState('');
  const [area, setArea] = useState(AREAS[0]);
  const [error, setError] = useState('');
  function submit(e) {
    e.preventDefault();
    if (!kind) { setError('Choose what you are seeing right now.'); return; }
    addCheckIn(kind, area);
    onClose();
  }
  return (
    <Modal eyebrow="SUPPLY CHECK-IN · DEMO" title="How is your water right now?" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <fieldset className="choice-group"><legend className="field-label">Current supply</legend>
          {KINDS.map((k) => <label key={k} className={kind === k ? 'picked' : ''}><input type="radio" name="kind" value={k} checked={kind === k} onChange={() => { setKind(k); setError(''); }} />{k}</label>)}
        </fieldset>
        {error && <p className="field-error">{error}</p>}
        <label className="field-label" htmlFor="w-area">Area</label>
        <Select id="w-area" icon={MapPin} value={area} onChange={(e) => setArea(e.target.value)}>{AREAS.map((a) => <option key={a}>{a}</option>)}</Select>
        <div className="modal-actions"><Button variant="outline" onClick={onClose}>Cancel</Button><Button type="submit">Add check-in</Button></div>
      </form>
    </Modal>
  );
}

export default function Witness() {
  const { witness, votes, vote, checkIns } = useDemo();
  const [modal, setModal] = useState(false);
  const voted = Object.values(votes).filter(Boolean).length;
  const verified = Math.min(100, 78 + voted * 2 + checkIns * 2);
  return (
    <>
      <PageHeading eyebrow="COMMUNITY SIGNALS" title="Water witness" description="Help build a reliable picture of water availability near you." action={<Button onClick={() => setModal(true)}><Droplet size={16} /> Check my supply</Button>} />
      <div className="metrics-grid">
        <Metric label="Community check-ins" value={(1284 + checkIns).toLocaleString('en-US')} change="Today" icon={Users} tone="blue" />
        <Metric label="Verified updates" value="89%" change="+3% this week" icon={ShieldCheck} tone="green" />
        <Metric label="Active neighborhoods" value="32" change="Across Karachi" icon={MapPin} tone="orange" />
        <Metric label="Your contributions" value={String(14 + voted + checkIns)} change="Community points" icon={CheckCircle2} tone="purple" />
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <SectionTitle title="Nearby community reports" sub="Confirm what is happening in your area" action={<span className="live-label"><i /> DEMO FEED</span>} />
          <div className="witness-reports">
            {witness.map((r) => {
              const count = r.count + (votes[r.id] === 'yes' ? 1 : 0);
              return (
                <article className="witness-report" key={r.id}>
                  <div className="witness-report-top">
                    <div className="witness-report-icon"><Droplet size={17} /></div>
                    <div className="witness-report-info"><b>{r.kind}</b><small><MapPin size={12} />{r.area}</small><small><Clock3 size={12} />{r.time} · {count} {count === 1 ? 'confirmation' : 'confirmations'}</small></div>
                    <Status>{count >= 10 ? 'Verified' : 'Unverified'}</Status>
                  </div>
                  <div className="vote-row">
                    {r.mine ? <span>Your check-in. Waiting for neighbors to confirm.</span> : (
                      <>
                        <span>{votes[r.id] ? 'Thanks. Tap again to undo.' : 'Is this still accurate?'}</span>
                        <div>
                          <button type="button" aria-pressed={votes[r.id] === 'yes'} className={votes[r.id] === 'yes' ? 'voted' : ''} onClick={() => vote(r.id, 'yes')}><ThumbsUp size={14} /> Yes</button>
                          <button type="button" aria-pressed={votes[r.id] === 'no'} className={votes[r.id] === 'no' ? 'voted no-vote' : ''} onClick={() => vote(r.id, 'no')}><ThumbsDown size={14} /> No</button>
                        </div>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        <section className="panel verification-panel">
          <SectionTitle title="Your community impact" sub="Gulshan-e-Iqbal · Block 7" />
          <div className="verification-score"><div className="score-dial" style={{ '--value': verified }}><div><strong>{verified}%</strong><small>VERIFIED</small></div></div><div><b>Strong participation</b><p>12 of 15 nearby residents have confirmed recent water updates.</p></div></div>
          <div className="verification-progress"><div><span>Area verification progress</span><b>{verified}%</b></div><Progress value={verified} /></div>
          <div className="contribution-card"><span className="contribution-icon"><ShieldCheck size={20} /></span><div><b>Trusted neighbor</b><small>Your confirmations help others make informed decisions.</small></div></div>
        </section>
      </div>
      <div className="community-guideline"><ShieldCheck size={18} /><div><b>Keep community updates useful</b><span>Only confirm what you have personally observed. Avoid sharing private household details.</span></div></div>
      {modal && <CheckIn onClose={() => setModal(false)} />}
    </>
  );
}
