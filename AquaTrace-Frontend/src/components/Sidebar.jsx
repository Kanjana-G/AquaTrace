import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Activity, Droplets, FileText, LayoutDashboard, LogOut, MessageSquare, ShieldCheck, Waves } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const links = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/stations', label: 'Monitoring stations', icon: Droplets },
    { to: '/community', label: 'Community', icon: MessageSquare },
    { to: '/reports', label: 'My reports', icon: FileText },
    ...(isAdmin ? [{ to: '/admin', label: 'Administration', icon: ShieldCheck }] : []),
  ];
  return (
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Waves size={21}/></span><span>Aqua<span>Trace</span></span></div>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="side-nav">
        {links.map(({to,label,icon:Icon}) => <NavLink key={to} to={to} className={({isActive}) => isActive ? 'side-link active' : 'side-link'}><Icon size={18}/>{label}</NavLink>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="user-chip"><div className="avatar">{(user?.name || 'U').slice(0,1).toUpperCase()}</div><div className="user-chip-text"><strong>{user?.name || 'AquaTrace user'}</strong><small>{isAdmin ? 'Administrator' : 'Community member'}</small></div></div>
        <button className="side-link logout-link" onClick={() => { logout(); navigate('/'); }}><LogOut size={18}/>Sign out</button>
      </div>
    </aside>
  );
}
