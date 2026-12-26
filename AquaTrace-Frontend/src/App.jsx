import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import { Login, Register } from './pages/AuthPages';
import Dashboard from './pages/Dashboard';
import Stations from './pages/Stations';
import Community from './pages/Community';
import Reports from './pages/Reports';
import Admin from './pages/Admin';

export default function App() {
  return <Routes>
    <Route path="/" element={<Landing/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route element={<ProtectedRoute/>}>
      <Route element={<AppLayout/>}>
        <Route path="/dashboard" element={<Dashboard/>}/>
        <Route path="/stations" element={<Stations/>}/>
        <Route path="/community" element={<Community/>}/>
        <Route path="/reports" element={<Reports/>}/>
      </Route>
    </Route>
    <Route element={<ProtectedRoute adminOnly/>}>
      <Route element={<AppLayout/>}>
        <Route path="/admin" element={<Admin/>}/>
      </Route>
    </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}
