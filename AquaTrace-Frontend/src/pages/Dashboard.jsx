import React from 'react';
import { useEffect, useState } from 'react';
import { Activity, Droplets, FileText, MessageSquare, ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Topbar from '../components/Topbar';
import StatCard from '../components/StatCard';
import Notice from '../components/Notice';

export default function Dashboard() {
  const [stations,setStations] = useState([]);
  const [posts,setPosts] = useState([]);
  const [reports,setReports] = useState([]);
  const [error,setError] = useState('');
  useEffect(() => {
    Promise.allSettled([api.get('/api/stations'),api.get('/api/posts'),api.get('/api/reports/my')]).then(results => {
      if(results[0].status==='fulfilled') setStations(asArray(results[0].value.data));
      if(results[1].status==='fulfilled') setPosts(asArray(results[1].value.data));
      if(results[2].status==='fulfilled') setReports(asArray(results[2].value.data));
      if(results.every(r=>r.status==='rejected')) setError('Could not load dashboard data. Check that the backend is running and your account is signed in.');
    });
  },[]);
  return <div className="content-page"><Topbar title="Your water overview" subtitle="A snapshot of monitoring activity and your community."/><Notice>{error}</Notice><div className="stats-grid"><StatCard label="Monitoring stations" value={stations.length} note="Stations available to explore" icon={Droplets}/><StatCard label="Community posts" value={posts.length} note="Visible community activity" icon={MessageSquare}/><StatCard label="Your reports" value={reports.length} note="Submissions you've made" icon={FileText}/></div><section className="section-block"><div className="section-heading"><div><div className="eyebrow">EXPLORE AQUATRACE</div><h2>Where would you like to go?</h2></div></div><div className="action-grid"><Link to="/stations" className="action-card"><span className="action-icon"><Droplets/></span><h3>Explore stations</h3><p>Browse groundwater monitoring locations and readings.</p><span className="action-link">View stations <ArrowUpRight size={16}/></span></Link><Link to="/community" className="action-card"><span className="action-icon"><MessageSquare/></span><h3>Community space</h3><p>Read local observations and share what you've noticed.</p><span className="action-link">Visit community <ArrowUpRight size={16}/></span></Link><Link to="/reports" className="action-card"><span className="action-icon"><FileText/></span><h3>Submit a report</h3><p>Report a water concern or suggest a monitoring location.</p><span className="action-link">My reports <ArrowUpRight size={16}/></span></Link></div></section><section className="section-block"><div className="section-heading"><div><div className="eyebrow">MONITORING NETWORK</div><h2>Recently available stations</h2></div><Link to="/stations" className="text-link">All stations <ArrowUpRight size={15}/></Link></div>{stations.length ? <div className="station-mini-list">{stations.slice(0,4).map(s=><div className="station-mini" key={s._id}><span className="station-mini-icon"><MapPin size={18}/></span><div><strong>{s.stationName}</strong><small>{s.location}{s.district ? `, ${s.district}` : ''}</small></div><span className="status-pill">{s.status || 'Listed'}</span></div>)}</div> : <div className="empty-state"><Droplets size={25}/><strong>No monitoring stations to show yet</strong><span>Station records will appear here when available.</span></div>}</section></div>;
}
function asArray(data){ if(Array.isArray(data)) return data; return data?.stations || data?.posts || data?.reports || data?.data || []; }
