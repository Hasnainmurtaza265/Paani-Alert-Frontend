import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Circle, CircleMarker, MapContainer, TileLayer, Tooltip, useMap, ZoomControl } from 'react-leaflet';
import { Filter, Layers, LocateFixed, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { useDemo } from '../context/DemoData';
import useDismiss from '../hooks/useDismiss';
import IncidentTimeline from '../components/IncidentTimeline';
import { Button, PageHeading, Select, Status } from '../components/UI';

const CENTER = [24.885, 67.09];
const typeFilters = { All: () => true, Leakage: (i) => /leak|damage/i.test(i.type), Shortage: (i) => /shortage|pressure/i.test(i.type), Flooding: (i) => /flood/i.test(i.type), Resolved: (i) => i.status === 'Resolved' };
const colorOf = (i) => (i.status === 'Resolved' ? '#147d52' : i.priority === 'High' ? '#e45d52' : '#e6a33c');

// Keeps Leaflet sized to its box (sidebar collapse, rotation) and follows the selection.
function MapSync({ focus, fitKey }) {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  useEffect(() => { if (focus) map.flyTo(focus, Math.max(map.getZoom(), 12), { duration: 0.6 }); }, [map, focus?.[0], focus?.[1], fitKey]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function LiveMap() {
  const { incidents, setToast } = useDemo();
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState('All');
  const [priority, setPriority] = useState('Any');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState(null);
  const [panel, setPanel] = useState(null); // 'layers' | 'filters'
  const [layers, setLayers] = useState({ markers: true, zones: false, muted: false });
  const [me, setMe] = useState(null);
  const [tilesFailed, setTilesFailed] = useState(false);
  const [timeline, setTimeline] = useState(false);
  const [focus, setFocus] = useState(null);
  const detail = useRef(null);
  const tileOk = useRef(false);
  const close = useCallback(() => setPanel(null), []);
  const layersRef = useDismiss(panel === 'layers', close);
  const filtersRef = useDismiss(panel === 'filters', close);

  const shown = useMemo(() => incidents.filter((i) => typeFilters[filter](i)
    && (priority === 'Any' || i.priority === priority)
    && `${i.id} ${i.area} ${i.type}`.toLowerCase().includes(query.trim().toLowerCase())), [incidents, filter, priority, query]);
  const selected = shown.find((i) => i.id === picked) || shown[0] || null;

  // Deep link from search, notifications and the dashboard: /app/map?incident=PA-2046
  const linked = params.get('incident');
  useEffect(() => {
    const item = incidents.find((i) => i.id === linked);
    if (!item) return;
    setFilter('All'); setPriority('Any'); setQuery(''); setPicked(item.id); setFocus(item.pos);
    setParams({}, { replace: true });
  }, [linked]); // eslint-disable-line react-hooks/exhaustive-deps

  function select(item, scroll) {
    setPicked(item.id);
    setFocus(item.pos);
    if (scroll && window.matchMedia('(max-width: 1100px)').matches) detail.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function locate() {
    if (!navigator.geolocation) { setToast('Location is not supported in this browser'); return; }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { const pos = [coords.latitude, coords.longitude]; setMe(pos); setFocus(pos); },
      () => setToast('Location unavailable. Check your browser permission.'),
      { timeout: 8000 },
    );
  }
  const reset = () => { setFilter('All'); setPriority('Any'); setQuery(''); };
  const toggleLayer = (key) => setLayers((l) => ({ ...l, [key]: !l[key] }));

  return (
    <>
      <PageHeading eyebrow="CITY-WIDE INCIDENT INTELLIGENCE" title="Live water map" description="Explore community-reported water issues across Karachi." action={
        <div className="dropdown" ref={layersRef}>
          <Button variant="outline" onClick={() => setPanel(panel === 'layers' ? null : 'layers')} aria-expanded={panel === 'layers'}><Layers size={16} /> Map layers</Button>
          {panel === 'layers' && (
            <div className="popover">
              <b>Map layers</b>
              <label className="check-row"><input type="checkbox" checked={layers.markers} onChange={() => toggleLayer('markers')} /> Incident markers</label>
              <label className="check-row"><input type="checkbox" checked={layers.zones} onChange={() => toggleLayer('zones')} /> Affected zones (illustrative)</label>
              <label className="check-row"><input type="checkbox" checked={layers.muted} onChange={() => toggleLayer('muted')} /> Muted base map</label>
            </div>
          )}
        </div>
      } />
      <div className="map-toolbar">
        <div className="map-search"><Search size={16} /><input aria-label="Search incidents on map" placeholder="Search neighborhood or incident" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <div className="filter-tabs" role="group" aria-label="Incident type">
          {Object.keys(typeFilters).map((f) => <button type="button" key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={filter === f ? 'selected' : ''}>{f}</button>)}
        </div>
        <div className="dropdown filter-button" ref={filtersRef}>
          <button type="button" className={`icon-button boxed ${priority !== 'Any' ? 'on' : ''}`} onClick={() => setPanel(panel === 'filters' ? null : 'filters')} aria-label="More filters" aria-expanded={panel === 'filters'}><SlidersHorizontal size={17} /></button>
          {panel === 'filters' && (
            <div className="popover">
              <b>Priority</b>
              <Select icon={Filter} value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority">{['Any', 'High', 'Medium', 'Low'].map((p) => <option key={p}>{p}</option>)}</Select>
              <Button variant="outline" onClick={() => { reset(); setPanel(null); }}>Reset all filters</Button>
            </div>
          )}
        </div>
      </div>
      <div className="map-workspace">
        <div className="map-column">
          <div className={`map-canvas ${layers.muted ? 'muted' : ''}`}>
            <MapContainer center={CENTER} zoom={11} scrollWheelZoom zoomControl={false} className="leaflet-fill">
              <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" eventHandlers={{ tileload: () => { tileOk.current = true; setTilesFailed(false); }, tileerror: () => { if (!tileOk.current) setTilesFailed(true); } }} />
              <ZoomControl position="topleft" />
              <MapSync focus={focus} />
              {layers.zones && shown.filter((i) => i.status !== 'Resolved').map((i) => <Circle key={`z${i.id}`} center={i.pos} radius={900 + i.reports * 100} pathOptions={{ color: colorOf(i), weight: 1, fillOpacity: 0.14 }} />)}
              {layers.markers && shown.map((i) => (
                <CircleMarker key={i.id} center={i.pos} radius={selected?.id === i.id ? 13 : 9} pathOptions={{ color: selected?.id === i.id ? '#102820' : '#fff', weight: 3, fillColor: colorOf(i), fillOpacity: 1 }} eventHandlers={{ click: () => select(i, false) }}>
                  <Tooltip direction="top" offset={[0, -8]}>{i.type} · {i.id}</Tooltip>
                </CircleMarker>
              ))}
              {me && <CircleMarker center={me} radius={8} pathOptions={{ color: '#fff', weight: 3, fillColor: '#2b7bd4', fillOpacity: 1 }}><Tooltip>You are here</Tooltip></CircleMarker>}
            </MapContainer>
            <div className="map-float-controls">
              <button type="button" onClick={locate} title="Locate me" aria-label="Locate me"><LocateFixed size={17} /></button>
              <button type="button" onClick={() => { setFocus([...CENTER]); setMe(null); }} title="Recenter on Karachi" aria-label="Recenter on Karachi"><MapPin size={17} /></button>
            </div>
            {tilesFailed && <div className="map-notice">Street tiles couldn’t load. Check your connection; markers still work.</div>}
            <div className="map-key"><span><i className="key-red" /> Needs attention</span><span><i className="key-amber" /> Monitoring</span><span><i className="key-green" /> Resolved</span></div>
          </div>
          <section className="panel map-nearby">
            <div className="map-side-head"><div><h2>Nearby incidents</h2><small>{shown.length} {shown.length === 1 ? 'report' : 'reports'} in view</small></div></div>
            {shown.length === 0 && <div className="empty-state">No incidents match these filters. <button type="button" className="link-button" onClick={reset}>Clear filters</button></div>}
            <div className="map-incident-list">
              {shown.map((item) => (
                <button type="button" key={item.id} aria-pressed={selected?.id === item.id} className={`map-incident ${selected?.id === item.id ? 'chosen' : ''}`} onClick={() => select(item, true)}>
                  <span className={`incident-symbol priority-${item.status === 'Resolved' ? 'done' : item.priority.toLowerCase()}`}><MapPin size={16} /></span>
                  <span className="map-incident-copy"><b>{item.type}</b><small>{item.area}</small><small>{item.time} · {item.reports} confirmations</small></span>
                  <span className="incident-chevron" aria-hidden="true">›</span>
                </button>
              ))}
            </div>
          </section>
        </div>
        <aside className="panel selected-incident" ref={detail} aria-label="Incident details">
          {!selected ? <div className="empty-state">Select an incident to see its details.</div> : (
            <>
              <div className="selected-head"><span className="eyebrow">SELECTED REPORT</span><b>{selected.id}</b></div>
              <div className="selected-photo">{selected.photo ? <img src={selected.photo} alt={`Photo for ${selected.id}`} /> : <div className="photo-placeholder"><MapPin size={22} /><small>No community photo yet</small></div>}</div>
              <h3>{selected.type}</h3>
              <p>{selected.description}</p>
              <dl className="selected-meta">
                <dt>Location</dt><dd>{selected.area}</dd>
                <dt>Status</dt><dd><Status>{selected.status}</Status></dd>
                <dt>Priority</dt><dd><Status>{selected.priority}</Status></dd>
                <dt>Confirmations</dt><dd>{selected.reports}</dd>
                <dt>Reported</dt><dd>{selected.time}</dd>
              </dl>
              <Button className="full-button" onClick={() => setTimeline(true)}>View incident timeline <span>→</span></Button>
            </>
          )}
        </aside>
      </div>
      {timeline && selected && <IncidentTimeline incident={selected} onClose={() => setTimeline(false)} />}
    </>
  );
}
