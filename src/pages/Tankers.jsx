import { useState } from 'react';
import { Check, CheckCircle2, Clock3, MapPin, Plus, Truck, UserRound } from 'lucide-react';
import Modal from '../components/Modal';
import { useDemo } from '../context/DemoData';
import { Button, Metric, PageHeading, SectionTitle, Select, Status } from '../components/UI';

const AREAS = ['Gulshan-e-Iqbal, Block 7', 'North Nazimabad, Block H', 'DHA Phase 5', 'Korangi No. 5', 'Saddar'];
const SIZES = ['500 litres', '1,000 litres', '2,000 litres', '3,000 litres'];
const PHONE = /^(\+92|0)3\d{9}$/;

function RequestForm({ onClose }) {
  const { requestTanker } = useDemo();
  const [form, setForm] = useState({ area: '', size: '1,000 litres', phone: '' });
  const [errors, setErrors] = useState({});
  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setErrors((e) => ({ ...e, [key]: undefined })); };
  function submit(e) {
    e.preventDefault();
    const next = {};
    if (!form.area) next.area = 'Choose a delivery area.';
    if (!PHONE.test(form.phone.replace(/[\s-]/g, ''))) next.phone = 'Enter a Pakistani mobile number, e.g. 0300 1234567.';
    setErrors(next);
    if (Object.keys(next).length) return;
    requestTanker(form);
    onClose();
  }
  return (
    <Modal eyebrow="NEW DELIVERY · DEMO" title="Request a water tanker" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <label className="field-label" htmlFor="t-area">Delivery area</label>
        <Select id="t-area" icon={MapPin} value={form.area} error={errors.area} onChange={(e) => set('area', e.target.value)}><option value="">Select an area</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</Select>
        {errors.area && <p className="field-error">{errors.area}</p>}
        <label className="field-label" htmlFor="t-size">Required volume</label>
        <Select id="t-size" icon={Truck} value={form.size} onChange={(e) => set('size', e.target.value)}>{SIZES.map((s) => <option key={s}>{s}</option>)}</Select>
        <label className="field-label" htmlFor="t-phone">Contact number</label>
        <input id="t-phone" className="text-input" type="tel" inputMode="tel" autoComplete="tel" placeholder="03XX XXXXXXX" aria-invalid={!!errors.phone} value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        {errors.phone && <p className="field-error">{errors.phone}</p>}
        <div className="modal-actions"><Button variant="outline" onClick={onClose}>Cancel</Button><Button type="submit">Submit request <span>→</span></Button></div>
      </form>
    </Modal>
  );
}

export default function Tankers() {
  const { tankers, cancelTanker } = useDemo();
  const [modal, setModal] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const current = tankers.find((t) => t.id === selectedId) || tankers[0];
  return (
    <>
      <PageHeading eyebrow="LOCAL WATER DELIVERY" title="Tanker network" description="Manage a request and follow its progress from queue to delivery." action={<Button onClick={() => setModal(true)}><Plus size={16} /> Request a tanker</Button>} />
      <div className="metrics-grid">
        <Metric label="Your active requests" value={String(tankers.length).padStart(2, '0')} change={`${tankers.length} in queue`} icon={Truck} tone="green" />
        <Metric label="Estimated wait" value="45 min" change="Sample estimate" icon={Clock3} tone="orange" />
        <Metric label="Nearby operators" value="08" change="In your service area" icon={UserRound} tone="blue" />
        <Metric label="Completed this month" value="03" change="Delivery history" icon={CheckCircle2} tone="purple" />
      </div>
      {!current ? (
        <section className="panel empty-state block">You have no active requests. <button type="button" className="link-button" onClick={() => setModal(true)}>Request a tanker</button></section>
      ) : (
        <section className="panel active-request">
          <div className="request-top">
            <div><span className="eyebrow">ACTIVE REQUEST · {current.id}</span><h2>Your water delivery</h2><p><MapPin size={14} /> {current.area}</p></div>
            <div className="request-actions">
              {tankers.length > 1 && <Select aria-label="Choose request" value={current.id} onChange={(e) => setSelectedId(e.target.value)}>{tankers.map((t) => <option key={t.id}>{t.id}</option>)}</Select>}
              <Status>In queue</Status>
              <Button variant="outline" onClick={() => cancelTanker(current.id)}>Cancel request</Button>
            </div>
          </div>
          <div className="delivery-visual">
            <ol className="delivery-route">
              <li className="route-step done"><span><Check size={15} /></span><b>Requested</b><small>{current.requestedAt}</small></li>
              <li className="route-step current"><span>2</span><b>Assigned</b><small>Waiting</small></li>
              <li className="route-step"><span>3</span><b>On the way</b><small>Pending</small></li>
              <li className="route-step"><span>4</span><b>Delivered</b><small>Pending</small></li>
            </ol>
            <div className="tanker-illustration" aria-hidden="true"><div className="truck-body"><span>WATER</span></div><div className="truck-cab" /><i /><i /></div>
          </div>
          <div className="request-details-grid">
            <div><small>QUEUE POSITION</small><b>#12 <span>of 48</span></b></div>
            <div><small>ESTIMATED ARRIVAL</small><b>~45 <span>minutes</span></b></div>
            <div><small>REQUESTED VOLUME</small><b>{current.size}</b></div>
            <div><small>DELIVERY STATUS</small><b className="green-text">Awaiting assignment</b></div>
          </div>
        </section>
      )}
      <div className="dashboard-grid">
        <section className="panel">
          <SectionTitle title="Nearby tanker operators" sub="Availability shown for demo purposes" />
          {[['Karachi Water Services', 'Gulshan service zone · 2.4 km', '4.8', 126, 'Available'], ['City Tanker Network', 'Johar / Gulshan · 4.1 km', '4.6', 84, 'Busy']].map(([name, zone, rating, count, status]) => (
            <div className="operator-row" key={name}><div className="operator-avatar"><Truck size={20} /></div><div className="operator-info"><b>{name}</b><small>{zone}</small><span className="operator-rating">★ {rating} <small>· {count} deliveries</small></span></div><Status>{status}</Status></div>
          ))}
        </section>
        <section className="panel tanker-note"><span className="eyebrow">BEFORE YOU REQUEST</span><h3>Keep your delivery details ready.</h3><p>Confirm your location, required volume, and a reachable contact number with the operator.</p><div className="info-note">This is a prototype. No real tanker booking or payment is made.</div></section>
      </div>
      {modal && <RequestForm onClose={() => setModal(false)} />}
    </>
  );
}
