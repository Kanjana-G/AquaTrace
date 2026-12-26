import React from 'react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Waves, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Notice from '../components/Notice';

export function Login() {
  const { login, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (isAuthenticated) return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
  const submit = async (e) => { e.preventDefault(); setError(''); setBusy(true); try { await login(form); navigate('/dashboard'); } catch (err) { setError(err.response?.data?.message || err.message || 'Unable to log in.'); } finally { setBusy(false); } };
  return <AuthShell title="Welcome back." description="Sign in to continue exploring your groundwater community."><form onSubmit={submit} className="auth-form"><label>Email address<input type="email" required autoComplete="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input type="password" required autoComplete="current-password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Enter your password"/></label><Notice>{error}</Notice><button className="button button-dark full-width" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button></form><p className="auth-switch">New to AquaTrace? <Link to="/register">Create an account</Link></p></AuthShell>;
}

export function Register() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  const submit = async (e) => { e.preventDefault(); setError(''); setBusy(true); try { await register(form); navigate('/dashboard'); } catch (err) { setError(err.response?.data?.message || err.message || 'Unable to create account.'); } finally { setBusy(false); } };
  return <AuthShell title="Join the community." description="Create an account to share observations and follow local water updates."><form onSubmit={submit} className="auth-form"><label>Full name<input required minLength="2" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your name"/></label><label>Email address<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input type="password" required minLength="6" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="Create a password"/></label><Notice>{error}</Notice><button className="button button-dark full-width" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button><p className="form-hint">Public registration creates a community user account. Administrator access is assigned separately.</p></form><p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p></AuthShell>;
}

function AuthShell({ title, description, children }) {
  return <div className="auth-page"><div className="auth-aside"><Link to="/" className="brand brand-light"><span className="brand-mark"><Waves size={21}/></span><span>Aqua<span>Trace</span></span></Link><div className="auth-aside-copy"><div className="eyebrow light-eyebrow">A COMMUNITY VIEW OF GROUNDWATER</div><h2>Every observation adds to the picture.</h2><p>Explore recorded monitoring data and bring local knowledge together.</p></div><span className="auth-aside-bottom">AQUATRACE / WATER DATA FOR EVERYONE</span></div><div className="auth-content"><Link to="/" className="back-home"><ArrowLeft size={15}/> Back to home</Link><div className="auth-card"><div className="eyebrow">YOUR AQUATRACE ACCOUNT</div><h1>{title}</h1><p className="auth-description">{description}</p>{children}</div></div></div>;
}
