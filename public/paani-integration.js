(() => {
  const API = (window.PAANI_API_URL || (['localhost','127.0.0.1'].includes(location.hostname) ? 'http://localhost:5000/api' : 'https://pani-alert-backend-eight.vercel.app/api')).replace(/\/$/, '');
  const TOKEN_KEY = 'paani_access_token';
  const USER_KEY = 'paani_user';
  let currentUser = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  let selectedCoords = [67.0011, 24.8607];
  let locationResolved = false;
  let resolvedAddress = '';
  const $ = (id) => document.getElementById(id);
  const esc = (v='') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const token = () => localStorage.getItem(TOKEN_KEY);
  async function api(path, options={}) {
    const headers = {'Content-Type':'application/json', ...(options.headers||{})};
    if (token()) headers.Authorization = `Bearer ${token()}`;
    const res = await fetch(`${API}${path}`, {...options, headers});
    const data = await res.json().catch(()=>({message:'Unexpected server response'}));
    if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
    return data;
  }
  function toast(message, error=false) {
    let el=$('pa-toast');
    if(!el){el=document.createElement('div');el.id='pa-toast';el.style.cssText='position:fixed;z-index:99999;bottom:24px;left:50%;transform:translateX(-50%);padding:13px 18px;border-radius:14px;background:#071b2e;border:1px solid #00f2ff;color:#dffaff;font:600 13px system-ui;box-shadow:0 8px 30px #0009;max-width:min(90vw,520px)';document.body.append(el);}
    el.style.borderColor=error?'#ff5b78':'#00f2ff';el.textContent=message;el.style.display='block';
    clearTimeout(el._timer);el._timer=setTimeout(()=>el.style.display='none',4200);
  }
  function authUI(){
    const wrap=document.createElement('div');wrap.innerHTML=`
      <div id="pa-account" style="position:fixed;z-index:10000;right:16px;top:16px;display:flex;gap:8px;align-items:center">
        <span id="pa-user-label" style="display:none;color:#bdfaff;background:#061a2cdd;border:1px solid #00f2ff66;padding:9px 12px;border-radius:12px;font:600 12px system-ui"></span>
        <button id="pa-auth-open" style="background:#00d9e8;color:#031523;border:0;padding:10px 14px;border-radius:12px;font:800 12px system-ui;cursor:pointer">SIGN IN / JOIN</button>
        <button id="pa-logout" style="display:none;background:#102b40;color:#c8faff;border:1px solid #00f2ff55;padding:10px 12px;border-radius:12px;font:700 11px system-ui;cursor:pointer">LOG OUT</button>
      </div>
      <div id="pa-auth-modal" style="display:none;position:fixed;inset:0;z-index:10001;background:#020a14dd;backdrop-filter:blur(12px);align-items:center;justify-content:center;padding:18px">
       <div style="width:min(100%,420px);background:#071b2e;border:1px solid #00eaff66;border-radius:22px;padding:24px;color:#eaffff;font-family:system-ui;box-shadow:0 20px 80px #000b">
        <div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#00eaff;letter-spacing:2px">PAANI ID</b><button id="pa-auth-close" style="background:none;border:0;color:#fff;font-size:24px;cursor:pointer">×</button></div>
        <div style="display:flex;gap:8px;margin:18px 0"><button id="pa-login-tab" style="flex:1;padding:10px;border-radius:10px;border:1px solid #00eaff;background:#00d9e8;color:#001827;font-weight:800">LOGIN</button><button id="pa-register-tab" style="flex:1;padding:10px;border-radius:10px;border:1px solid #24506a;background:#0b2940;color:#dff">CREATE ACCOUNT</button></div>
        <form id="pa-auth-form" style="display:grid;gap:12px">
         <input id="pa-name" placeholder="Full name" autocomplete="name" style="display:none;padding:13px;border-radius:10px;background:#041322;border:1px solid #28516a;color:white">
         <input id="pa-email" type="email" required placeholder="Email address" autocomplete="email" style="padding:13px;border-radius:10px;background:#041322;border:1px solid #28516a;color:white">
         <input id="pa-password" type="password" required minlength="8" placeholder="Password (minimum 8 characters)" autocomplete="current-password" style="padding:13px;border-radius:10px;background:#041322;border:1px solid #28516a;color:white">
         <button id="pa-auth-submit" style="padding:13px;border-radius:10px;border:0;background:#00d9e8;color:#001827;font-weight:900;cursor:pointer">LOGIN</button>
         <small style="color:#8baebe">New registrations receive the Resident role. Authority and operator roles must be assigned by an administrator.</small>
        </form>
       </div>
      </div>`;
    document.body.append(wrap);
    let mode='login';
    const setMode=m=>{mode=m;$('pa-name').style.display=m==='register'?'block':'none';$('pa-auth-submit').textContent=m==='login'?'LOGIN':'CREATE ACCOUNT';$('pa-login-tab').style.background=m==='login'?'#00d9e8':'#0b2940';$('pa-login-tab').style.color=m==='login'?'#001827':'#dff';$('pa-register-tab').style.background=m==='register'?'#00d9e8':'#0b2940';$('pa-register-tab').style.color=m==='register'?'#001827':'#dff';};
    $('pa-auth-open').onclick=()=>{$('pa-auth-modal').style.display='flex';};
    $('pa-auth-close').onclick=()=>{$('pa-auth-modal').style.display='none';};
    $('pa-login-tab').onclick=()=>setMode('login');$('pa-register-tab').onclick=()=>setMode('register');
    $('pa-auth-form').onsubmit=async e=>{e.preventDefault();const btn=$('pa-auth-submit');btn.disabled=true;try{
      const body={email:$('pa-email').value,password:$('pa-password').value};if(mode==='register')body.name=$('pa-name').value;
      const result=await api(`/auth/${mode}`,{method:'POST',body:JSON.stringify(body)});
      localStorage.setItem(TOKEN_KEY,result.token);localStorage.setItem(USER_KEY,JSON.stringify(result.user));currentUser=result.user;
      $('pa-auth-modal').style.display='none';refreshAccount();toast(`Welcome ${result.user.name}! Account connected.`);
      connectSocket();loadDashboard();loadAlerts();loadIncidentMarkers();
    }catch(err){toast(err.message,true);}finally{btn.disabled=false;}};
    $('pa-logout').onclick=()=>{localStorage.removeItem(TOKEN_KEY);localStorage.removeItem(USER_KEY);currentUser=null;refreshAccount();toast('You have been signed out.');};
    setMode('login');refreshAccount();
  }
  function refreshAccount(){
    $('pa-auth-open').style.display=currentUser?'none':'block';$('pa-logout').style.display=currentUser?'block':'none';
    $('pa-user-label').style.display=currentUser?'block':'none';
    if(currentUser)$('pa-user-label').textContent=`${currentUser.name} · ${currentUser.role}`;
  }
  async function loadAlerts(){
    if(!token())return;
    try{const r=await api('/platform/alerts');const feed=$('alertFeed');if(!feed)return;
      const existing=feed.querySelector('[data-pa-alert-history]');if(existing)existing.remove();
      const block=document.createElement('div');block.dataset.paAlertHistory='true';block.style.cssText='margin-top:12px;padding-top:12px;border-top:1px solid #00eaff55';
      block.innerHTML='<div style="font-weight:800;color:#00eaff;margin-bottom:8px">SAVED EMERGENCY ALERT HISTORY</div>'+r.data.map(a=>`<div style="display:flex;justify-content:space-between;gap:10px;padding:7px 0;color:${a.active?'#ff8b9a':'#8cf2cf'}"><span>${esc(a.message)}</span><small>${new Date(a.createdAt).toLocaleString()}</small></div>`).join('')||'<small>No saved alerts.</small>';
      feed.prepend(block);
    }catch(e){console.warn('Alert history:',e.message);}
  }
  function requireAuth(){if(!token()){$('pa-auth-modal').style.display='flex';toast('Please sign in to continue.',true);return false;}return true;}
  function addFeatureDock(){
    const dock=document.createElement('div');dock.id='pa-feature-dock';dock.style.cssText='position:fixed;z-index:9998;left:14px;bottom:14px;display:flex;gap:6px;flex-wrap:wrap;max-width:calc(100vw - 28px)';
    document.getElementById('pa-feature-dock')?.remove();document.getElementById('pa-feature-panel')?.remove();
    const labels=['MY REPORTS','WATER WITNESS','WATER PASSPORT','STRESS RADAR','LEAK CALCULATOR','MY BOOKINGS','AI ASSISTANT'];
    const featureIds=[0,1,2,3,4,5,6];
    if(currentUser && ['water_authority','super_admin'].includes(currentUser.role)){labels.push('ADMIN CONTROL');featureIds.push(7);}
    if(currentUser && ['tanker_operator','water_authority','super_admin'].includes(currentUser.role)){labels.push('TANKER QUEUE');featureIds.push(8);}
    dock.innerHTML=labels.map((x,i)=>`<button data-feature="${featureIds[i]}" style="background:#061b2ddd;border:1px solid #00eaff88;color:#bffaff;border-radius:10px;padding:9px 11px;font:800 10px system-ui;letter-spacing:.4px;cursor:pointer">${x}</button>`).join('');
    document.body.append(dock);
    const panel=document.createElement('div');panel.id='pa-feature-panel';panel.style.cssText='display:none;position:fixed;z-index:9997;left:14px;bottom:62px;width:min(520px,calc(100vw - 28px));max-height:60vh;overflow:auto;background:#06192bf2;border:1px solid #00eaff88;border-radius:18px;padding:18px;color:#e9fcff;font:13px system-ui;box-shadow:0 18px 60px #000a';
    document.body.append(panel);
    dock.onclick=e=>{const b=e.target.closest('button[data-feature]');if(!b)return;if(!requireAuth())return;showFeature(Number(b.dataset.feature));};
  }
  async function showFeature(which){
    const p=$('pa-feature-panel');p.style.display='block';p.innerHTML='<b style="color:#00eaff">Loading live data…</b>';
    try{
      if(which===0){const r=await api('/incidents?mine=true&limit=30');p.innerHTML=`<b>MY WATER REPORTS (${r.pagination.total})</b>${r.data.map(i=>`<div style="padding:10px 0;border-bottom:1px solid #24506a"><b>${esc(i.incidentId)} · ${esc(i.title)}</b><div style="color:#8ee8f1">${esc(i.status)} · ${esc(i.severity)}</div><small>${esc(i.address)}</small></div>`).join('')||'<p>No reports yet.</p>'}`;}
      if(which===1){const r=await api('/incidents?limit=20');p.innerHTML=`<b>WATER WITNESS · COMMUNITY VERIFICATION</b><p style="color:#9dc5d5">Confirm or dispute reports from your community. You cannot verify your own report.</p>${r.data.map(i=>`<div style="padding:10px 0;border-bottom:1px solid #24506a"><b>${esc(i.title)}</b><div>${esc(i.address)} · ${esc(i.communityStats?.agreementPercentage||0)}% agreement</div><div style="display:flex;gap:7px;margin-top:7px"><button data-vote="confirm" data-id="${i._id}" style="background:#087c67;color:white;border:0;padding:7px 10px;border-radius:8px">CONFIRM</button><button data-vote="dispute" data-id="${i._id}" style="background:#70344a;color:white;border:0;padding:7px 10px;border-radius:8px">DISPUTE</button></div></div>`).join('')||'<p>No community reports available.</p>'}`;
        p.querySelectorAll('[data-vote]').forEach(b=>b.onclick=async()=>{try{await api(`/community/incidents/${b.dataset.id}/confirm`,{method:'POST',body:JSON.stringify({vote:b.dataset.vote})});toast('Your Water Witness response was saved.');showFeature(1);}catch(e){toast(e.message,true);}});
      }
      if(which===2){const r=await api('/passport/me');const d=r.data;p.innerHTML=`<b>WATER PASSPORT</b><h2 style="font-size:28px;color:#00eaff;margin:10px 0">${d.points} POINTS</h2><b>${esc(d.level)}</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px">${Object.entries(d.stats).map(([k,v])=>`<div style="background:#0d2b42;padding:12px;border-radius:10px"><small>${esc(k.replace(/[A-Z]/g,' $&'))}</small><h3 style="font-size:20px">${v}</h3></div>`).join('')}</div>`;}
      if(which===3){const r=await api('/ai/stress-radar');p.innerHTML=`<b>WATER STRESS RADAR</b><p style="color:#9dc5d5">Priority estimates from open reports; not official sensor readings.</p>${r.data.map(x=>`<div style="padding:10px 0;border-bottom:1px solid #24506a"><b>${esc(x._id)}</b><div>${x.reports} reports · ${x.critical} high/critical · <strong style="color:#00eaff">${x.stressScore}/100 stress index</strong></div></div>`).join('')||'<p>No active reports yet.</p>'}`;}
      if(which===4){p.innerHTML=`<b>LEAK IMPACT CALCULATOR</b><form id="pa-leak-form" style="display:grid;gap:9px;margin-top:12px"><input id="pa-leak-rate" type="number" min="0.1" step="0.1" required placeholder="Leak rate (litres per hour)" style="padding:11px;background:#041322;color:white;border:1px solid #28516a;border-radius:9px"><input id="pa-leak-hours" type="number" min="0.1" step="0.1" required placeholder="Duration (hours)" style="padding:11px;background:#041322;color:white;border:1px solid #28516a;border-radius:9px"><button style="padding:11px;background:#00d9e8;color:#001827;border:0;border-radius:9px;font-weight:900">CALCULATE ESTIMATED WATER LOSS</button></form><div id="pa-leak-result"></div>`;$('pa-leak-form').onsubmit=async e=>{e.preventDefault();try{const r=await api('/ai/leak-impact',{method:'POST',body:JSON.stringify({rateLitersPerHour:Number($('pa-leak-rate').value),durationHours:Number($('pa-leak-hours').value)})});const x=r.data.results;$('pa-leak-result').innerHTML=`<h3 style="color:#00eaff;margin-top:12px">Estimated loss: ${x.durationLossLiters} L</h3><p>Daily: ${x.dailyLossLiters} L · Monthly: ${x.monthlyLossLiters} L (${x.monthlyLossCubicMeters} m³)</p><small style="color:#8eacbb">Estimate only; not a calibrated sensor reading.</small>`;}catch(e){toast(e.message,true);}};}
      if(which===5){const r=await api('/tankers/mine');p.innerHTML=`<b>MY TANKER BOOKINGS</b>${r.data.map(b=>`<div style="padding:10px 0;border-bottom:1px solid #24506a"><b>${esc(b.bookingId)} · ${b.capacityLiters} L</b><div>${esc(b.address)}</div><strong style="color:#00eaff">${esc(b.status)}</strong><small style="display:block;color:#8eacbb">${new Date(b.createdAt).toLocaleString()}</small></div>`).join('')||'<p>No tanker bookings submitted yet.</p>'}`;}
      if(which===6){p.innerHTML=`<b>PAANI WATER ASSISTANT</b><p style="color:#9dc5d5">Ask about water conservation, reporting and safe next steps. AI provider configuration is required on the backend.</p><form id="pa-ai-form" style="display:grid;gap:9px;margin-top:12px"><textarea id="pa-ai-question" required maxlength="2000" placeholder="How should I report low water pressure in my area?" style="min-height:85px;padding:11px;background:#041322;color:white;border:1px solid #28516a;border-radius:9px"></textarea><button style="padding:11px;background:#00d9e8;color:#001827;border:0;border-radius:9px;font-weight:900">ASK ASSISTANT</button></form><div id="pa-ai-answer" style="white-space:pre-wrap;margin-top:12px"></div>`;$('pa-ai-form').onsubmit=async e=>{e.preventDefault();const answer=$('pa-ai-answer');answer.textContent='Thinking…';try{const r=await api('/ai/assistant',{method:'POST',body:JSON.stringify({message:$('pa-ai-question').value})});answer.textContent=r.answer;}catch(e){answer.textContent=e.message;}};}
      if(which===7){const r=await api('/platform/dashboard');const d=r.data;const items=await api('/incidents?limit=25');p.innerHTML=`<b>ADMIN CONTROL CENTER</b><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:12px 0">${Object.entries(d).map(([k,v])=>`<div style="padding:10px;background:#0d2b42;border-radius:10px"><small>${esc(k)}</small><h3 style="font-size:20px">${v}</h3></div>`).join('')}</div><b>RECENT INCIDENTS · STATUS MANAGEMENT</b>${items.data.map(i=>`<div style="padding:10px 0;border-bottom:1px solid #24506a"><b>${esc(i.incidentId)} · ${esc(i.title)}</b><div style="color:#8ee8f1">${esc(i.status)} · ${esc(i.address)}</div><select data-status-id="${i._id}" style="margin-top:6px;background:#041322;color:white;padding:7px;border-radius:8px;border:1px solid #28516a"><option>${esc(i.status)}</option>${['Pending','Under Review','Verified','Assigned','In Progress','Resolved','Reopened','Rejected'].filter(x=>x!==i.status).map(x=>`<option>${x}</option>`).join('')}</select></div>`).join('')}`;p.querySelectorAll('[data-status-id]').forEach(sel=>sel.onchange=async()=>{try{await api(`/incidents/${sel.dataset.statusId}/status`,{method:'PATCH',body:JSON.stringify({status:sel.value,note:'Updated from Admin Control Center'})});toast('Incident status updated.');}catch(e){toast(e.message,true);}});}
      if(which===8){const r=await api('/tankers');p.innerHTML=`<b>TANKER OPERATOR QUEUE</b>${r.data.map(b=>`<div style="padding:10px 0;border-bottom:1px solid #24506a"><b>${esc(b.bookingId)} · ${b.capacityLiters} L</b><div>${esc(b.address)} · ${esc(b.status)}</div><select data-booking-id="${b._id}" style="margin-top:6px;background:#041322;color:white;padding:7px;border-radius:8px;border:1px solid #28516a"><option>${esc(b.status)}</option>${['Accepted','Dispatched','Delivered','Cancelled'].filter(x=>x!==b.status).map(x=>`<option>${x}</option>`).join('')}</select></div>`).join('')||'<p>No tanker requests.</p>'}`;p.querySelectorAll('[data-booking-id]').forEach(sel=>sel.onchange=async()=>{try{await api(`/tankers/${sel.dataset.bookingId}/status`,{method:'PATCH',body:JSON.stringify({status:sel.value})});toast('Booking status updated.');}catch(e){toast(e.message,true);}});}
    }catch(e){p.innerHTML=`<b style="color:#ff8195">Could not load feature</b><p>${esc(e.message)}</p>`;}
  }
  let paMap=null, paSelectedMarker=null, paIncidentLayer=null, paMapRefreshTimer=null;
  const KARACHI_CENTER=[24.8607,67.0011];
  function setMapStatus(message){const el=$('pa-map-status');if(el)el.textContent=message;}
  function placeSelectedMarker(lat,lng,label='Selected report location'){
    if(!paMap||!window.L)return;
    if(paSelectedMarker)paSelectedMarker.remove();
    paSelectedMarker=L.marker([lat,lng],{title:label,draggable:true}).addTo(paMap).bindPopup(esc(label)).openPopup();
    paSelectedMarker.on('dragend',async()=>{
      const point=paSelectedMarker.getLatLng();selectedCoords=[point.lng,point.lat];locationResolved=true;
      try{resolvedAddress=await reverseGeocode(point.lat,point.lng);$('pa-report-address').value=resolvedAddress;}
      catch(_){resolvedAddress=`Pinned location (${point.lat.toFixed(5)}, ${point.lng.toFixed(5)})`;$('pa-report-address').value=resolvedAddress;}
    });
  }
  async function reverseGeocode(lat,lng){
    const url=`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;
    const response=await fetch(url,{headers:{'Accept-Language':'en'}});
    if(!response.ok)throw new Error('Address lookup failed');
    const row=await response.json();if(!row.display_name)throw new Error('Address not found for this pin.');
    return row.display_name;
  }
  function initRealMap(){
    const el=$('pa-real-map');if(!el||!window.L||paMap)return;
    paMap=L.map(el,{zoomControl:true,scrollWheelZoom:true}).setView(KARACHI_CENTER,11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    }).addTo(paMap);
    paIncidentLayer=L.layerGroup().addTo(paMap);
    paMap.on('click',async event=>{
      const {lat,lng}=event.latlng;selectedCoords=[lng,lat];locationResolved=true;
      placeSelectedMarker(lat,lng);setMapStatus('Pin selected · resolving address…');
      try{resolvedAddress=await reverseGeocode(lat,lng);$('pa-report-address').value=resolvedAddress;setMapStatus('Location pinned and address filled');}
      catch(_){resolvedAddress=`Pinned location (${lat.toFixed(5)}, ${lng.toFixed(5)})`;$('pa-report-address').value=resolvedAddress;setMapStatus('Pin selected · address unavailable');}
    });
    $('zoomInBtn')?.addEventListener('click',()=>paMap.zoomIn());
    $('zoomOutBtn')?.addEventListener('click',()=>paMap.zoomOut());
    $('zoomResetBtn')?.addEventListener('click',()=>paMap.setView(KARACHI_CENTER,11));
    document.querySelectorAll('[data-target="map"]').forEach(btn=>btn.addEventListener('click',()=>setTimeout(()=>paMap?.invalidateSize(),300)));
    setTimeout(()=>paMap.invalidateSize(),350);setMapStatus('Map ready · Karachi');loadIncidentMarkers();
    if(!paMapRefreshTimer)paMapRefreshTimer=setInterval(()=>loadIncidentMarkers(),30000);
  }
  async function loadIncidentMarkers(){
    if(!paMap||!paIncidentLayer)return;
    const list=$('mapZoneList');
    if(!token()){setMapStatus('Sign in to view community water reports');if(list)list.innerHTML='<div style="padding:12px;color:#9dc5d5;font-size:12px">Sign in to view submitted water reports on the map.</div>';return;}
    try{
      const result=await api('/incidents?limit=100');paIncidentLayer.clearLayers();
      if(list)list.innerHTML='';
      (result.data||[]).forEach(item=>{
        const coords=item.location?.coordinates;if(!Array.isArray(coords)||coords.length!==2||!coords.every(Number.isFinite))return;
        const [lng,lat]=coords;
        const color=item.severity==='critical'||item.severity==='high'?'#ff4d6d':item.severity==='moderate'?'#ffbf47':'#00e5ff';
        const marker=L.circleMarker([lat,lng],{radius:8,color:'#ffffff',weight:2,fillColor:color,fillOpacity:.95});
        marker.bindPopup(`<strong>${esc(item.title)}</strong><br><span>${esc(item.category?.replaceAll('_',' '))}</span><br><span>Status: ${esc(item.status)}</span><br><span>Severity: ${esc(item.severity)}</span><br><small>${esc(item.address)}</small>`).addTo(paIncidentLayer);
        if(list){
          const row=document.createElement('button');row.type='button';row.style.cssText='width:100%;text-align:left;padding:11px;border:1px solid #00eaff44;border-radius:12px;background:#071b2e;color:#e8fcff;margin-bottom:8px;cursor:pointer';
          row.innerHTML=`<b style="color:${color}">${esc(item.severity?.toUpperCase())}</b><div style="font-weight:700;margin-top:3px">${esc(item.title)}</div><small style="color:#9dc5d5">${esc(item.address)}</small>`;
          row.onclick=()=>{paMap.setView([lat,lng],16);marker.openPopup();};list.append(row);
        }
      });
      setMapStatus(`${(result.data||[]).length} community reports loaded`);
      if(list&&!list.children.length)list.innerHTML='<div style="padding:12px;color:#9dc5d5;font-size:12px">No submitted reports yet. Pin a location and submit the first report.</div>';
    }catch(error){setMapStatus('Could not load reports · '+error.message);}
  }
  async function geocode(query){
    const response=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query+', Karachi, Pakistan')}`,{headers:{'Accept-Language':'en'}});
    if(!response.ok)throw new Error('Map search is temporarily unavailable. Try again.');
    const rows=await response.json();if(!rows.length)throw new Error('Location not found. Try a nearby landmark or enter coordinates manually.');
    const lat=Number(rows[0].lat),lng=Number(rows[0].lon);
    selectedCoords=[lng,lat];locationResolved=true;resolvedAddress=rows[0].display_name;
    if(paMap){paMap.setView([lat,lng],16);placeSelectedMarker(lat,lng,resolvedAddress);}
    return resolvedAddress;
  }
  function addReportAndMapSearch(){
    const map=$('page-map');if(!map)return;
    initRealMap();
    const box=document.createElement('div');box.style.cssText='margin:18px 0;padding:18px;background:#061b2ddd;border:1px solid #00eaff66;border-radius:18px;color:#e8fcff;font:13px system-ui';
    box.innerHTML=`<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px"><div><b style="color:#00eaff">REPORT A WATER ISSUE</b><p style="color:#91b7c9;margin-top:4px">Search an address or enter it manually. Location coordinates are saved with the report.</p></div><button id="pa-use-location" style="padding:9px 12px;background:#0a5261;color:white;border:0;border-radius:9px">USE MY LOCATION</button></div>
    <div style="display:flex;gap:8px;margin:12px 0"><input id="pa-location-search" placeholder="Search area / street / landmark" style="min-width:0;flex:1;padding:11px;background:#041322;color:white;border:1px solid #2a536c;border-radius:9px"><button id="pa-location-find" style="background:#00d9e8;color:#001827;border:0;border-radius:9px;padding:0 14px;font-weight:800">SEARCH</button></div>
    <form id="pa-report-form" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px">
    <input id="pa-report-title" required placeholder="Issue title" style="grid-column:1/-1;padding:11px;background:#041322;color:white;border:1px solid #2a536c;border-radius:9px">
    <select id="pa-report-category" style="padding:11px;background:#041322;color:white;border:1px solid #2a536c;border-radius:9px"><option value="water_shortage">Water shortage</option><option value="no_water_supply">No water supply</option><option value="water_leakage">Water leakage</option><option value="pipe_damage">Pipe damage</option><option value="low_water_pressure">Low water pressure</option><option value="irregular_water_supply">Irregular supply</option><option value="suspected_contaminated_water">Contaminated water</option><option value="infrastructure_damage">Infrastructure damage</option><option value="other">Other</option></select>
    <select id="pa-report-severity" style="padding:11px;background:#041322;color:white;border:1px solid #2a536c;border-radius:9px"><option>moderate</option><option>low</option><option>high</option><option>critical</option></select>
    <input id="pa-report-address" required placeholder="Full address / area" style="grid-column:1/-1;padding:11px;background:#041322;color:white;border:1px solid #2a536c;border-radius:9px">
    <textarea id="pa-report-description" required placeholder="Describe the problem…" style="grid-column:1/-1;min-height:75px;padding:11px;background:#041322;color:white;border:1px solid #2a536c;border-radius:9px"></textarea>
    <button style="grid-column:1/-1;padding:13px;background:#00d9e8;color:#001827;border:0;border-radius:10px;font-weight:900">SUBMIT WATER REPORT</button></form>`;
    map.append(box);
    $('pa-location-find').onclick=async()=>{try{const q=$('pa-location-search').value.trim();if(!q)throw new Error('Enter a location to search.');$('pa-report-address').value=await geocode(q);toast('Location found and pinned on the live map.');setMapStatus('Search result pinned');}catch(e){toast(e.message,true);}};
    $('pa-use-location').onclick=()=>{if(!navigator.geolocation)return toast('Geolocation is not supported.',true);navigator.geolocation.getCurrentPosition(pos=>{selectedCoords=[pos.coords.longitude,pos.coords.latitude];locationResolved=true;resolvedAddress=`Pinned location (${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)})`;$('pa-report-address').value=resolvedAddress;if(paMap){paMap.setView([pos.coords.latitude,pos.coords.longitude],17);placeSelectedMarker(pos.coords.latitude,pos.coords.longitude,'Your current location');}toast('Your current location was selected and pinned.');setMapStatus('Your current location pinned');},()=>toast('Location permission was not granted.',true),{enableHighAccuracy:true,timeout:12000});};
    $('pa-report-form').onsubmit=async e=>{e.preventDefault();if(!requireAuth())return;const address=$('pa-report-address').value.trim();try{
      if(!address)throw new Error('Please enter an address.');
      if(!locationResolved || resolvedAddress !== address){await geocode(address);}
      const result=await api('/incidents',{method:'POST',body:JSON.stringify({title:$('pa-report-title').value,description:$('pa-report-description').value,category:$('pa-report-category').value,severity:$('pa-report-severity').value,address,coordinates:selectedCoords})});
      toast(`Report submitted: ${result.data.incidentId}`);e.target.reset();locationResolved=false;resolvedAddress='';loadIncidentMarkers();
    }catch(err){toast(err.message,true);}};
  }
  function connectSocket(){
    if(!window.io || window._paaniSocket)return;
    const socket=window.io(API.replace(/\/api$/,''),{auth:{token:token()}});
    window._paaniSocket=socket;
    socket.on('connect',()=>{if(currentUser){socket.emit('join:user',currentUser.id);socket.emit('join:role',currentUser.role);}});
    socket.on('alert:new',a=>toast(a.message,a.active));
    socket.on('incident:new',incident=>{loadIncidentMarkers();toast(`New water report: ${incident.title}`);});
    socket.on('incident:updated',()=>loadIncidentMarkers());
    socket.on('incident:status_updated',a=>{toast(`${a.incidentId}: status changed to ${a.newStatus}`);loadIncidentMarkers();});
    socket.on('booking:updated',b=>toast(`Tanker booking ${b.bookingId}: ${b.status}`));
  }
  function addScheduleAddress(){
    const page=$('page-schedule');if(!page)return;
    const wrap=document.createElement('div');wrap.style.cssText='margin:12px 0;padding:14px;border:1px solid #00eaff66;border-radius:14px;background:#041b2c';
    wrap.innerHTML=`<label style="display:block;color:#aefaff;font:700 12px system-ui;margin-bottom:7px">DELIVERY ADDRESS</label><input id="pa-booking-address" placeholder="Enter delivery address / area" style="width:100%;padding:11px;background:#031322;color:white;border:1px solid #2b526b;border-radius:9px"><div style="display:flex;gap:8px;margin-top:8px"><button id="pa-booking-geocode" style="padding:8px 10px;border:1px solid #00eaff;color:#aefaff;background:transparent;border-radius:8px">Find address coordinates</button><span style="color:#84aabd;font:11px system-ui;align-self:center">Search address first to pin delivery.</span></div>`;
    const first=page.querySelector('.glass-card');if(first)first.append(wrap);else page.prepend(wrap);
    $('pa-booking-geocode').onclick=async()=>{try{const q=$('pa-booking-address').value.trim();$('pa-booking-address').value=await geocode(q);toast('Delivery address located.');}catch(e){toast(e.message,true);}};
  }
  function interceptBooking(){
    document.addEventListener('click',async e=>{
      const btn=e.target.closest('#confirmBookingBtn');if(!btn)return;
      e.preventDefault();e.stopImmediatePropagation();
      if(!requireAuth())return;
      const address=$('pa-booking-address')?.value.trim();
      if(!address){toast('Enter a delivery address first.',true);$('pa-booking-address')?.focus();return;}
      try{
        if(!selectedCoords || !selectedCoords.length)await geocode(address);
        const cap=Number(String(window.selectedCap||'2500L').replace(/\D/g,''))||2500;
        const result=await api('/tankers',{method:'POST',body:JSON.stringify({capacityLiters:cap,address,coordinates:selectedCoords,preferredSlot:(typeof selectedEta !== 'undefined' ? selectedEta : '35 MINS')})});
        $('modalMsg').textContent=`Booking ${result.data.bookingId} received. The tanker operator will update its status.`;
        $('modalEta').textContent='PENDING';$('bookingModal').classList.remove('hidden');$('bookingModal').classList.add('flex');
        toast(`Tanker request ${result.data.bookingId} saved.`);
      }catch(err){toast(err.message,true);}
    },true);
  }
  async function loadDashboard(){
    if(!token())return;
    try{const r=await api('/platform/dashboard');const d=r.data;
      const stats=document.querySelectorAll('[data-pa-stat]');
      stats.forEach(el=>{const k=el.dataset.paStat;if(k in d)el.textContent=d[k];});
    }catch(e){console.warn('Paani dashboard sync:',e.message);}
  }
  function interceptEmergency(){
    const btn=$('activateAlertBtn');if(!btn)return;
    btn.addEventListener('click',async e=>{
      if(!requireAuth()){e.stopImmediatePropagation();e.preventDefault();return;}
      if(!['water_authority','super_admin'].includes(currentUser?.role)){e.stopImmediatePropagation();e.preventDefault();toast('Emergency alerts can only be activated by Water Authority or Super Admin.',true);}
    },true);
    // The existing button updates the local visual state. Persist only for authorized roles.
    btn.addEventListener('click',async()=>{
      if(!['water_authority','super_admin'].includes(currentUser?.role))return;
      const active=document.body.classList.contains('alert-active');
      try{await api('/platform/alerts/emergency',{method:'POST',body:JSON.stringify({active,zone:'Karachi'})});}catch(e){toast(e.message,true);}
    });
  }
  async function init(){
    authUI();addFeatureDock();addReportAndMapSearch();addScheduleAddress();interceptBooking();interceptEmergency();
    if(token()){try{const r=await api('/auth/me');currentUser=r.user;localStorage.setItem(USER_KEY,JSON.stringify(currentUser));refreshAccount();connectSocket();loadDashboard();loadAlerts();}catch(e){localStorage.removeItem(TOKEN_KEY);localStorage.removeItem(USER_KEY);currentUser=null;refreshAccount();}}
    else refreshAccount();
    initRealMap();
    const health=await fetch(`${API}/health`).then(r=>r.ok).catch(()=>false);
    if(!health)toast('Backend not reachable. Check the deployed API URL, Vercel deployment and backend environment variables.',true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
