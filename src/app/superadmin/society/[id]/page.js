'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || '').replace(/^["'\s]+|["'\s]+$/g, '') ||
  'https://societypro-backend-production-e249.up.railway.app';

const Badge = ({ label, color }) => (
  <span style={{
    background: color + '15', color, fontSize: 11, fontWeight: 700,
    padding: '3px 10px', borderRadius: 20, border: `1px solid ${color}30`,
  }}>{label}</span>
);

const statusColor = { active:'#16A34A', trial:'#2563EB', expired:'#DC2626', suspended:'#F59E0B' };
const planColor   = { starter:'#64748B', standard:'#7C3AED', premium:'#D97706' };

export default function SocietyManagePage() {
  const router = useRouter();
  const { id } = useParams();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg]         = useState('');
  const [action, setAction]   = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('superAdminToken') : null;

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API_URL}/api/super/societies/${id}`, { headers });
      const d = await r.json();
      if (d.success) setData(d);
    } catch(e) {}
    setLoading(false);
  };

  useEffect(() => { if (!token) { router.push('/superadmin/login'); return; } load(); }, []);

  const patch = async (endpoint, body, label) => {
    setAction(label);
    setMsg('');
    try {
      const r = await fetch(`${API_URL}/api/super/societies/${id}/${endpoint}`, {
        method: 'PATCH', headers, body: JSON.stringify(body),
      });
      const d = await r.json();
      if (d.success) { setMsg(`✅ ${label} successful`); load(); }
      else setMsg(`❌ ${d.message}`);
    } catch(e) { setMsg('❌ Network error'); }
    setAction('');
  };

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      fontFamily:'DM Sans,system-ui,sans-serif', background:'#F8FAFC' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:32, marginBottom:12 }}>⏳</div>
        <div style={{ color:'#64748B' }}>Loading society data...</div>
      </div>
    </div>
  );

  if (!data) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      fontFamily:'DM Sans,system-ui,sans-serif' }}>
      <div>Society not found. <button onClick={() => router.push('/superadmin')} style={{ color:'#2563EB', background:'none', border:'none', cursor:'pointer' }}>← Back</button></div>
    </div>
  );

  const s = data.society;
  const u = data.usage || {};

  return (
    <div style={{ minHeight:'100vh', background:'#F8FAFC', fontFamily:'DM Sans,system-ui,sans-serif' }}>

      {/* Top bar */}
      <div style={{ background:'white', borderBottom:'1px solid #E2E8F0', padding:'14px 24px',
        display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <button onClick={() => router.push('/superadmin')} style={{
            background:'#F1F5F9', border:'none', borderRadius:8, padding:'7px 14px',
            fontSize:13, fontWeight:600, cursor:'pointer', color:'#374151',
          }}>← All Societies</button>
          <div>
            <div style={{ fontWeight:800, fontSize:17, color:'#0F172A' }}>{s.name}</div>
            <div style={{ fontSize:12, color:'#64748B' }}>{s.city}, {s.state} · {s.total_flats} flats</div>
          </div>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <Badge label={s.status?.toUpperCase()} color={statusColor[s.status] || '#64748B'} />
          <Badge label={(s.plan || 'starter').toUpperCase()} color={planColor[s.plan] || '#64748B'} />
          {s.is_demo && <Badge label="DEMO" color="#F59E0B" />}
        </div>
      </div>

      <div style={{ maxWidth:900, margin:'0 auto', padding:'24px 20px' }}>

        {msg && (
          <div style={{
            padding:'10px 16px', borderRadius:8, marginBottom:16, fontSize:13, fontWeight:600,
            background: msg.startsWith('✅') ? '#F0FDF4' : '#FEF2F2',
            color: msg.startsWith('✅') ? '#16A34A' : '#DC2626',
            border: `1px solid ${msg.startsWith('✅') ? '#BBF7D0' : '#FECACA'}`,
          }}>{msg}</div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:20 }}>

          {/* Society Info */}
          <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #E2E8F0',
            boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ fontWeight:700, fontSize:14, color:'#0F172A', marginBottom:14 }}>📋 Society Details</div>
            {[
              ['Secretary', s.secretary_name],
              ['Email', s.secretary_email],
              ['Phone', s.secretary_phone || '—'],
              ['Address', s.address || '—'],
              ['Registered', s.registered_at ? new Date(s.registered_at).toLocaleDateString('en-IN') : '—'],
              ['Trial Ends', s.trial_ends_at ? new Date(s.trial_ends_at).toLocaleDateString('en-IN') : '—'],
            ].map(([k, v]) => (
              <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'7px 0',
                borderBottom:'1px solid #F8FAFC', fontSize:13 }}>
                <span style={{ color:'#64748B', fontWeight:600 }}>{k}</span>
                <span style={{ color:'#0F172A', fontWeight:500, textAlign:'right', maxWidth:'55%', wordBreak:'break-word' }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Usage Stats */}
          <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #E2E8F0',
            boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ fontWeight:700, fontSize:14, color:'#0F172A', marginBottom:14 }}>📊 Usage</div>
            {[
              ['👥 Tenants',       u.tenants       || 0],
              ['🔧 Maintenance',   u.maintenance   || 0],
              ['📢 Announcements', u.announcements || 0],
              ['🚶 Visitors',      u.visitors      || 0],
            ].map(([k, v]) => (
              <div key={k} style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
                padding:'9px 0', borderBottom:'1px solid #F8FAFC' }}>
                <span style={{ fontSize:13, color:'#374151' }}>{k}</span>
                <span style={{ fontSize:18, fontWeight:800, color:'#0F172A' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Management Actions */}
        <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #E2E8F0',
          boxShadow:'0 2px 8px rgba(0,0,0,0.04)', marginBottom:20 }}>
          <div style={{ fontWeight:700, fontSize:14, color:'#0F172A', marginBottom:16 }}>⚙️ Manage Account</div>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:12 }}>

            {/* Extend trial */}
            {!s.is_demo && (
              <>
                <button
                  disabled={!!action}
                  onClick={() => patch('trial', { days: 30 }, 'Extend trial 30 days')}
                  style={{ padding:'12px 16px', background:'#EFF6FF', color:'#2563EB',
                    border:'1.5px solid #BFDBFE', borderRadius:10, fontWeight:700,
                    fontSize:13, cursor:'pointer', fontFamily:'inherit' }}>
                  {action === 'Extend trial 30 days' ? '⏳ Working...' : '📅 Extend Trial +30 Days'}
                </button>

                <button
                  disabled={!!action}
                  onClick={() => patch('trial', { days: 7 }, 'Extend trial 7 days')}
                  style={{ padding:'12px 16px', background:'#F0FDF4', color:'#16A34A',
                    border:'1.5px solid #BBF7D0', borderRadius:10, fontWeight:700,
                    fontSize:13, cursor:'pointer', fontFamily:'inherit' }}>
                  {action === 'Extend trial 7 days' ? '⏳ Working...' : '📅 Extend Trial +7 Days'}
                </button>
              </>
            )}

            {/* Activate */}
            <button
              disabled={!!action}
              onClick={() => patch('status', { status: 'active' }, 'Activate')}
              style={{ padding:'12px 16px', background:'#F0FDF4', color:'#16A34A',
                border:'1.5px solid #BBF7D0', borderRadius:10, fontWeight:700,
                fontSize:13, cursor:'pointer', fontFamily:'inherit' }}>
              {action === 'Activate' ? '⏳ Working...' : '✅ Set Active'}
            </button>

            {/* Suspend */}
            <button
              disabled={!!action}
              onClick={() => { if (confirm('Suspend this society? Their admins will not be able to login.')) patch('status', { status: 'suspended' }, 'Suspend'); }}
              style={{ padding:'12px 16px', background:'#FFFBEB', color:'#D97706',
                border:'1.5px solid #FDE68A', borderRadius:10, fontWeight:700,
                fontSize:13, cursor:'pointer', fontFamily:'inherit' }}>
              {action === 'Suspend' ? '⏳ Working...' : '⏸️ Suspend Account'}
            </button>

            {/* Change plan */}
            {['starter','standard','premium'].map(plan => (
              <button
                key={plan}
                disabled={!!action || s.plan === plan}
                onClick={() => patch('plan', { plan }, `Change to ${plan}`)}
                style={{ padding:'12px 16px',
                  background: s.plan === plan ? '#F8FAFC' : '#F5F3FF',
                  color: s.plan === plan ? '#94A3B8' : '#7C3AED',
                  border: `1.5px solid ${s.plan === plan ? '#E2E8F0' : '#DDD6FE'}`,
                  borderRadius:10, fontWeight:700, fontSize:13,
                  cursor: s.plan === plan ? 'default' : 'pointer', fontFamily:'inherit',
                  textTransform:'capitalize',
                }}>
                {action === `Change to ${plan}` ? '⏳...' : `${s.plan === plan ? '✓ ' : ''}${plan.charAt(0).toUpperCase()+plan.slice(1)} Plan`}
              </button>
            ))}
          </div>
        </div>

        {/* Recent invoices */}
        {data.invoices?.length > 0 && (
          <div style={{ background:'white', borderRadius:14, padding:20, border:'1px solid #E2E8F0',
            boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ fontWeight:700, fontSize:14, color:'#0F172A', marginBottom:14 }}>🧾 Invoices</div>
            {data.invoices.slice(0,5).map(inv => (
              <div key={inv.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center',
                padding:'9px 0', borderBottom:'1px solid #F8FAFC', fontSize:13 }}>
                <div>
                  <div style={{ fontWeight:700, color:'#0F172A' }}>{inv.invoice_no}</div>
                  <div style={{ fontSize:11, color:'#94A3B8' }}>{new Date(inv.issued_at).toLocaleDateString('en-IN')}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontWeight:800, color:'#0F172A' }}>₹{Number(inv.total).toLocaleString()}</div>
                  <Badge label={inv.status?.toUpperCase()} color={inv.status==='paid'?'#16A34A':'#F59E0B'} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
