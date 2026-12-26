import React from 'react';
import { useEffect, useState } from 'react';
import { Droplets, MapPin, Activity, Plus, X } from 'lucide-react';
import api from '../services/api';
import Topbar from '../components/Topbar';
import Notice from '../components/Notice';
import { useAuth } from '../context/AuthContext';

export default function Stations() {
  const { isAdmin } = useAuth();
  const [stations,setStations] = useState([]);
  const [selected,setSelected] = useState(null);
  const [readings,setReadings] = useState([]);
  const [error,setError] = useState('');
  const [showForm,setShowForm] = useState(false);
  const [form,setForm] = useState({stationName:'',location:'',district:'',latitude:'',longitude:'',stationType:'Observation Well',status:'Active'});
  const [busy,setBusy] = useState(false);
  const load = () => api.get('/api/stations').then(r=>setStations(asArray(r.data))).catch(e=>setError(e.response?.data?.message || 'Unable to load stations.'));
  useEffect(()=>{load();},[]);
  const openStation = async (station) => { setSelected(station); setReadings([]); try { const r=await api.get(`/api/stations/${station._id}/readings`); setReadings(asArray(r.data)); } catch { setReadings(station.readings || []); } };
  const create = async(e)=>{e.preventDefault();setBusy(true);setError('');try{await api.post('/api/stations',{...form,latitude:Number(form.latitude),longitude:Number(form.longitude)});setShowForm(false);setForm({stationName:'',location:'',district:'',latitude:'',longitude:'',stationType:'Observation Well',status:'Active'});load();}catch(err){setError(err.response?.data?.message || 'Could not create station.');}finally{setBusy(false);}};
  return <div className="content-page"><Topbar title="Monitoring stations" subtitle="Explore groundwater monitoring locations and their recorded observations."/><Notice>{error}</Notice><div className="section-toolbar"><div className="eyebrow">{stations.length} STATIONS LISTED</div>{isAdmin && <button className="button button-dark button-small" onClick={()=>setShowForm(!showForm)}><Plus size={16}/> Add station</button>}</div>
    {showForm && <form className="panel form-panel" onSubmit={create}><div className="panel-heading"><h3>New monitoring station</h3><button type="button" className="icon-button" onClick={()=>setShowForm(false)}><X size={18}/></button></div><div className="form-grid"><Field label="Station name" value={form.stationName} onChange={v=>setForm({...form,stationName:v})}/><Field label="Location" value={form.location} onChange={v=>setForm({...form,location:v})}/><Field label="District" value={form.district} onChange={v=>setForm({...form,district:v})}/><Field label="Station type" value={form.stationType} onChange={v=>setForm({...form,stationType:v})}/><Field label="Latitude" type="number" value={form.latitude} onChange={v=>setForm({...form,latitude:v})}/><Field label="Longitude" type="number" value={form.longitude} onChange={v=>setForm({...form,longitude:v})}/></div><button className="button button-dark" disabled={busy}>{busy?'Saving…':'Save station'}</button></form>}
    {stations.length ? <div className="station-grid">{stations.map(s=><article className="station-card" key={s._id}><div className="station-card-top"><span className="station-icon"><Droplets size={20}/></span><span className="status-pill">{s.status || 'Listed'}</span></div><div className="eyebrow">{s.stationType || 'MONITORING STATION'}</div><h3>{s.stationName}</h3><p className="station-location"><MapPin size={14}/>{s.location}{s.district ? `, ${s.district}` : ''}</p><div className="station-card-bottom"><span>{s.readings?.length || 0} embedded readings</span><button className="text-link" onClick={()=>openStation(s)}>View details <span>→</span></button></div></article>)}</div> : <div className="empty-state"><Droplets size={28}/><strong>No stations have been added yet</strong><span>Monitoring stations added by an administrator will appear here.</span></div>}
    {selected && <div className="modal-backdrop" onClick={()=>setSelected(null)}><div className="modal-card" onClick={e=>e.stopPropagation()}><div className="panel-heading"><div><div className="eyebrow">STATION DETAILS</div><h2>{selected.stationName}</h2></div><button className="icon-button" onClick={()=>setSelected(null)}><X/></button></div><p className="muted">{selected.location}, {selected.district}</p><h3 className="subheading">Recorded groundwater readings</h3>{readings.length ? <div className="reading-list">{readings.map((r,i)=><div className="reading-row" key={r._id || i}><div><strong>{Number(r.waterLevel).toFixed(2)} m bgl</strong><small>{r.recordedAt ? new Date(r.recordedAt).toLocaleDateString() : 'Date not provided'}</small></div><span>{r.rainfall ?? '—'} mm rainfall</span></div>)}</div> : <div className="empty-inline">No readings have been recorded for this station yet.</div>}<p className="data-note">m bgl means metres below ground level. A larger value indicates that the water level is farther below the ground surface.</p></div></div>}
  </div>;
}
function Field({label,value,onChange,type='text'}){return <label>{label}<input type={type} required value={value} onChange={e=>onChange(e.target.value)}/></label>}
function asArray(data){return Array.isArray(data)?data:data?.stations || data?.readings || data?.data || []}
