import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, CheckCircle2, CloudUpload, Crosshair, Droplet, MapPin, ShieldCheck, Sparkles, X } from 'lucide-react';
import { Button, PageHeading, Select } from '../components/UI';
import { useDemo } from '../context/DemoData';
import { ISSUE_TYPES, locations } from '../data/mock';

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_CHARS = 500;
const empty = { type: '', area: '', desc: '' };

export default function Report() {
  const { addIncident } = useDemo();
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState('');
  const [analyzed, setAnalyzed] = useState(false);
  const [reportId, setReportId] = useState('');
  const input = useRef(null);
  const formRef = useRef(null);
  const kept = useRef(false); // the submitted report keeps using the preview URL

  useEffect(() => {
    if (!file) { setPreview(''); return undefined; }
    const url = URL.createObjectURL(file);
    kept.current = false;
    setPreview(url);
    return () => { if (!kept.current) URL.revokeObjectURL(url); };
  }, [file]);

  const set = (key, value) => { setForm((f) => ({ ...f, [key]: value })); setErrors((e) => ({ ...e, [key]: undefined })); };
  function pick(next) {
    if (!next || reportId) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(next.type)) return setErrors((e) => ({ ...e, file: 'Please choose a JPG, PNG or WEBP image.' }));
    if (next.size > MAX_BYTES) return setErrors((e) => ({ ...e, file: 'That image is larger than 10 MB.' }));
    setErrors((e) => ({ ...e, file: undefined }));
    setAnalyzed(false);
    setFile(next);
  }
  function removeFile() { setFile(null); setAnalyzed(false); if (input.current) input.current.value = ''; }
  function locate() {
    if (!navigator.geolocation) { setLocating('Location is not supported in this browser.'); return; }
    setLocating('Finding your location…');
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => { setCoords([c.latitude, c.longitude]); setLocating(`Pin attached (${c.latitude.toFixed(4)}, ${c.longitude.toFixed(4)}). Still choose the area above.`); },
      () => setLocating('Couldn’t get your location. Choose the area above instead.'),
      { timeout: 8000 },
    );
  }
  function submit(event) {
    event.preventDefault();
    const next = {};
    if (!form.type) next.type = 'Choose an issue type.';
    if (!form.area) next.area = 'Choose where this is happening.';
    if (form.desc.trim() && form.desc.trim().length < 10) next.desc = 'Add a little more detail (at least 10 characters) or leave it blank.';
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() => formRef.current.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    kept.current = true;
    setReportId(addIncident({ type: form.type, area: form.area, description: form.desc.trim(), coords, photo: preview }));
  }
  function again() { setForm(empty); removeFile(); setErrors({}); setCoords(null); setLocating(''); setReportId(''); }

  return (
    <>
      <PageHeading eyebrow="COMMUNITY REPORTING" title="Report a water issue" description="A clear report helps your neighborhood get the attention it needs." />
      <div className="report-layout">
        <form className="panel report-form" onSubmit={submit} noValidate ref={formRef}>
          <div className="form-section-head"><span className="form-step">01</span><div><h2>Tell us what happened</h2><p>Add the details you know.</p></div></div>
          <fieldset disabled={!!reportId}>
            <label className="field-label" htmlFor="type">Issue type <span>Required</span></label>
            <Select id="type" icon={Droplet} value={form.type} error={errors.type} onChange={(e) => set('type', e.target.value)}>
              <option value="">Select an issue type</option>{ISSUE_TYPES.map((t) => <option key={t}>{t}</option>)}
            </Select>
            {errors.type && <p className="field-error">{errors.type}</p>}

            <span className="field-label">Add a photo <span>Recommended</span></span>
            <div className={`upload-box ${file ? 'has-file' : ''}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}>
              {file ? (
                <>
                  {preview && <img className="upload-preview" src={preview} alt="Selected upload preview" />}
                  <b>{file.name}</b>
                  <small>{(file.size / 1024 / 1024).toFixed(2)} MB · <button type="button" className="link-button" onClick={() => input.current.click()}>replace</button></small>
                  <button type="button" className="remove-file" onClick={removeFile} aria-label="Remove photo"><X size={15} /></button>
                </>
              ) : (
                <button type="button" className="upload-trigger" onClick={() => input.current.click()}>
                  <span className="upload-icon"><CloudUpload size={23} /></span>
                  <b>Drop your photo here, or <u>browse files</u></b>
                  <small>JPG, PNG or WEBP · up to 10 MB</small>
                </button>
              )}
              <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => pick(e.target.files[0])} />
            </div>
            {errors.file && <p className="field-error">{errors.file}</p>}

            <label className="field-label" htmlFor="area">Where is it happening? <span>Required</span></label>
            <Select id="area" icon={MapPin} value={form.area} error={errors.area} onChange={(e) => set('area', e.target.value)}>
              <option value="">Select an area</option>{Object.keys(locations).map((a) => <option key={a}>{a}</option>)}
            </Select>
            {errors.area && <p className="field-error">{errors.area}</p>}
            <button type="button" className="location-detect" onClick={locate}><Crosshair size={15} /> Use my current location</button>
            {locating && <p className="field-hint">{locating}</p>}

            <label className="field-label" htmlFor="desc">Describe the issue <span>Optional</span></label>
            <textarea id="desc" className="text-input" rows="4" maxLength={MAX_CHARS} aria-invalid={!!errors.desc} value={form.desc} onChange={(e) => set('desc', e.target.value)} placeholder="Tell us what you noticed, when it started, and any helpful details..." />
            <div className="char-count">{form.desc.length}/{MAX_CHARS}</div>
            {errors.desc && <p className="field-error">{errors.desc}</p>}
          </fieldset>
          <div className="form-footer">
            <small><ShieldCheck size={14} /> Your contact details are not shown publicly.</small>
            <Button type="submit" disabled={!!reportId}>{reportId ? <><CheckCircle2 size={16} /> Report submitted</> : <>Submit report <span>→</span></>}</Button>
          </div>
          {reportId && (
            <div className="success-banner" role="status">
              <CheckCircle2 size={20} />
              <div><b>Demo report created: {reportId}</b><small>It appears on the map and admin console for this session only. Nothing was sent to a server.</small>
                <div className="success-actions"><Link className="button button-outline" to={`/app/map?incident=${reportId}`}>View on map</Link><Button variant="outline" onClick={again}>Report another</Button></div>
              </div>
            </div>
          )}
        </form>
        <aside className="report-aside">
          <div className="ai-card">
            <div className="ai-card-head"><span className="ai-spark"><Sparkles size={17} /></span><div><b>AI report assistant</b><small>Preview experience</small></div><span className="beta-tag">BETA</span></div>
            <p>Once a photo is attached, the assistant can help categorize the issue and highlight useful details.</p>
            {file ? (
              <div className="ai-preview">
                <div className="ai-preview-file"><Camera size={17} /><span>{file.name}</span></div>
                <Button variant="outline" className="full-button" onClick={() => setAnalyzed(true)}><Sparkles size={15} /> Analyze photo</Button>
                {analyzed && <div className="analysis-result"><b>Suggested category</b><span>{form.type || 'Pipeline leakage'}</span><small>Simulated suggestion. No image analysis is running.</small>{!form.type && <button type="button" className="link-button" disabled={!!reportId} onClick={() => set('type', 'Pipeline leakage')}>Use this category</button>}</div>}
              </div>
            ) : <div className="ai-empty"><Sparkles size={22} /><span>Add a photo to preview AI assistance</span></div>}
          </div>
          <div className="panel help-card"><span className="eyebrow">GOOD TO KNOW</span><h3>What makes a useful report?</h3><ul><li><CheckCircle2 size={15} /> A clear photo of the issue</li><li><CheckCircle2 size={15} /> A specific nearby landmark</li><li><CheckCircle2 size={15} /> When you first noticed it</li></ul></div>
          <div className="privacy-note"><ShieldCheck size={18} /><p><b>Your safety matters.</b><br />Avoid including faces, private documents, or personal information in photos.</p></div>
        </aside>
      </div>
    </>
  );
}
