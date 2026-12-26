import React from 'react';
import { Bell, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Topbar({ eyebrow = 'AQUATRACE / OVERVIEW', title, subtitle }) {
  const { user } = useAuth();
  return <header className="topbar"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div><div className="topbar-actions"><div className="topbar-user"><span className="avatar small">{(user?.name || 'U').slice(0,1).toUpperCase()}</span><span>{user?.name || 'User'}</span></div></div></header>;
}
