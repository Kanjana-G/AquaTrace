import React from 'react';
export default function StatCard({ label, value, note, icon: Icon }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span>{Icon && <span className="stat-icon"><Icon size={18}/></span>}</div><div className="stat-value">{value}</div>{note && <div className="stat-note">{note}</div>}</article>;
}
