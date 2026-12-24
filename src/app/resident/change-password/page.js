"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || '').replace(/^["'\s]+|["'\s]+$/g, '') ||
  'https://societypro-backend-production-e249.up.railway.app';

export default function ChangePassword() {
  const router = useRouter();
  const [cur, setCur] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (pw.length < 8) return setErr('New password must be at least 8 characters.');
    if (pw !== pw2) return setErr('New passwords do not match.');
    setBusy(true);
    try {
      const token = localStorage.getItem('residentToken') || localStorage.getItem('token');
      const r = await fetch(`${API_URL}/api/resident/change-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ current_password: cur, new_password: pw }),
      });
      const d = await r.json();
      if (!r.ok) { setErr(d.message || 'Could not change password.'); setBusy(false); return; }
      localStorage.removeItem('mustChangePw');
      router.replace('/resident');
    } catch (_) { setErr('Cannot connect to server.'); setBusy(false); }
  };

  const input = { width: '100%', padding: '12px 14px', border: '1.5px solid #E2E8F0', borderRadius: 10, fontSize: 15, boxSizing: 'border-box', marginBottom: 14 };
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: '#F8FAFC', fontFamily: 'DM Sans, system-ui, sans-serif' }}>
      <form onSubmit={submit} style={{ width: '100%', maxWidth: 400, background: '#fff', borderRadius: 16, padding: 28, boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
        <h2 style={{ margin: '0 0 6px', fontSize: 22 }}>Set your own password</h2>
        <p style={{ margin: '0 0 20px', color: '#64748B', fontSize: 14 }}>For your safety, choose a new password before continuing.</p>
        <label style={{ fontSize: 13, fontWeight: 600 }}>Password you were given</label>
        <input style={input} type="password" value={cur} onChange={e => setCur(e.target.value)} autoComplete="current-password" required />
        <label style={{ fontSize: 13, fontWeight: 600 }}>New password (min 8 characters)</label>
        <input style={input} type="password" value={pw} onChange={e => setPw(e.target.value)} autoComplete="new-password" required />
        <label style={{ fontSize: 13, fontWeight: 600 }}>Confirm new password</label>
        <input style={input} type="password" value={pw2} onChange={e => setPw2(e.target.value)} autoComplete="new-password" required />
        {err && <div style={{ background: '#FEF2F2', color: '#B91C1C', padding: '10px 12px', borderRadius: 8, fontSize: 13, marginBottom: 14 }}>{err}</div>}
        <button disabled={busy} style={{ width: '100%', padding: 13, background: '#2563EB', color: '#fff', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
          {busy ? 'Saving…' : 'Save and continue'}
        </button>
      </form>
    </div>
  );
}
