'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || '').replace(/^["'\s]+|["'\s]+$/g, '') ||
  'https://societypro-backend-production-e249.up.railway.app';

const fmt = n => '₹' + Number(n || 0).toLocaleString('en-IN');

const TABS = [
  { id: 'home',       label: '🏠 Home'       },
  { id: 'dues',       label: '💰 My Dues'    },
  { id: 'complaints', label: '🎫 Complaints' },
  { id: 'notices',    label: '📢 Notices'    },
  { id: 'visitors',   label: '🔐 Visitors'   },
];

const statusColor = {
  Paid: '#16A34A', Pending: '#D97706', Overdue: '#DC2626',
  Open: '#2563EB', 'In Progress': '#7C3AED', Resolved: '#16A34A', Closed: '#94A3B8',
};

export default function ResidentPortal() {
  const router = useRouter();
  useEffect(() => { try { if (localStorage.getItem('mustChangePw') === '1') router.replace('/resident/change-password'); } catch(_) {} }, []);

  const [resident,    setResident]    = useState(null);
  const [profile,     setProfile]     = useState(null);
  const [tab,         setTab]         = useState('home');
  const [dues,        setDues]        = useState([]);
  const [duesSummary, setDuesSummary] = useState({});
  const [complaints,  setComplaints]  = useState([]);
  const [notices,     setNotices]     = useState([]);
  const [visitors,    setVisitors]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [showForm,    setShowForm]    = useState(false);
  const [showNotice,  setShowNotice]  = useState(null);
  const [form,        setForm]        = useState({ category: 'general', title: '', description: '', priority: 'Medium' });
  const [submitting,  setSubmitting]  = useState(false);
  const [msg,         setMsg]         = useState('');

  const token = typeof window !== 'undefined'
    ? (localStorage.getItem('residentToken') || localStorage.getItem('token'))
    : null;

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  // ── Auth guard ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored  = localStorage.getItem('resident') || localStorage.getItem('user');
    const userType = localStorage.getItem('userType');
    if (!stored || (userType && userType !== 'resident' && userType !== 'tenant')) {
      router.push('/resident-login'); return;
    }
    const r = JSON.parse(stored);
    if (!r.flat && r.flat_number) r.flat = r.flat_number;
    setResident(r);
  }, []);

  // ── Fetch all resident data once logged in ──────────────────────────────────
  const fetchAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [profRes, duesRes, compRes, noticeRes, visRes] = await Promise.all([
        fetch(`${API_URL}/api/resident/profile`,    { headers }),
        fetch(`${API_URL}/api/resident/dues`,        { headers }),
        fetch(`${API_URL}/api/resident/complaints`,  { headers }),
        fetch(`${API_URL}/api/resident/notices`,     { headers }),
        fetch(`${API_URL}/api/resident/visitors`,    { headers }),
      ]);

      const [profData, duesData, compData, noticeData, visData] = await Promise.all([
        profRes.json(), duesRes.json(), compRes.json(), noticeRes.json(), visRes.json(),
      ]);

      if (profData.success)   setProfile(profData.profile);
      if (duesData.success)   { setDues(duesData.dues); setDuesSummary(duesData.summary || {}); }
      if (compData.success)   setComplaints(compData.complaints);
      if (noticeData.success) setNotices(noticeData.notices);
      if (visData.success)    setVisitors(visData.visitors);
    } catch (e) {
      console.error('Fetch error:', e.message);
    }
    setLoading(false);
  }, [token]);

  useEffect(() => { if (resident) fetchAll(); }, [resident]);

  const logout = () => {
    ['resident','user','token','residentToken','userType','society'].forEach(k => localStorage.removeItem(k));
    document.cookie.split(';').forEach(c => {
      document.cookie = c.replace(/^ +/, '').replace(/=.*/, '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/');
    });
    router.push('/resident-login');
  };

  const submitComplaint = async () => {
    if (!form.title) return;
    setSubmitting(true);
    setMsg('');
    try {
      const r = await fetch(`${API_URL}/api/resident/complaints`, {
        method: 'POST', headers,
        body: JSON.stringify(form),
      });
      const d = await r.json();
      if (d.success) {
        setMsg('✅ Complaint submitted successfully!');
        setShowForm(false);
        setForm({ category: 'general', title: '', description: '', priority: 'Medium' });
        fetchAll();
      } else {
        setMsg('❌ ' + d.message);
      }
    } catch { setMsg('❌ Network error. Please try again.'); }
    setSubmitting(false);
  };

  const disp = profile || resident;
  if (!disp) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      fontFamily:'DM Sans,sans-serif', background:'#F8FAFC' }}>
      <div style={{ textAlign:'center', color:'#64748B' }}>Loading your portal...</div>
    </div>
  );

  const pendingDues  = dues.filter(d => d.status === 'Pending' || d.status === 'Overdue');
  const openComps    = complaints.filter(c => c.status === 'Open' || c.status === 'In Progress');

  return (
    <div style={{ minHeight:'100vh', background:'#F1F5F9', fontFamily:'DM Sans,system-ui,sans-serif' }}>

      {/* Navbar */}
      <nav style={{ background:'#0F172A', height:56, display:'flex', alignItems:'center',
        padding:'0 20px', justifyContent:'space-between', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:32, height:32, borderRadius:9, background:'#2563EB',
            display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 }}>🏢</div>
          <div>
            <div style={{ fontWeight:800, fontSize:14, color:'white' }}>Resident Portal</div>
            <div style={{ fontSize:10, color:'#64748B' }}>
              {profile?.society_name || resident?.society || 'SocietyPro'}
            </div>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ textAlign:'right' }}>
            <div style={{ fontWeight:700, fontSize:13, color:'white' }}>{disp.name}</div>
            <div style={{ fontSize:11, color:'#94A3B8' }}>Flat {disp.flat}</div>
          </div>
          <button onClick={logout} style={{ background:'#1E293B', border:'1px solid #334155',
            borderRadius:7, padding:'6px 12px', color:'#94A3B8', fontSize:12,
            fontWeight:600, cursor:'pointer', fontFamily:'inherit' }}>
            Logout
          </button>
        </div>
      </nav>

      {/* Tabs */}
      <div style={{ background:'white', borderBottom:'1px solid #E2E8F0', overflowX:'auto' }}>
        <div style={{ display:'flex', minWidth:'max-content', padding:'0 16px' }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding:'13px 16px', background:'none', border:'none',
              borderBottom: tab===t.id ? '2px solid #2563EB' : '2px solid transparent',
              color: tab===t.id ? '#2563EB' : '#64748B',
              fontWeight: tab===t.id ? 700 : 500, fontSize:13,
              cursor:'pointer', fontFamily:'inherit', whiteSpace:'nowrap',
            }}>{t.label}</button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth:720, margin:'0 auto', padding:'20px 16px' }}>

        {msg && (
          <div style={{
            padding:'10px 16px', borderRadius:8, marginBottom:14, fontSize:13, fontWeight:600,
            background: msg.startsWith('✅') ? '#F0FDF4' : '#FEF2F2',
            color: msg.startsWith('✅') ? '#16A34A' : '#DC2626',
            border:`1px solid ${msg.startsWith('✅') ? '#BBF7D0' : '#FECACA'}`,
          }}>{msg}</div>
        )}

        {loading && (
          <div style={{ textAlign:'center', padding:32, color:'#94A3B8', fontSize:13 }}>
            Loading your data...
          </div>
        )}

        {/* ── HOME TAB ─────────────────────────────────────────────────────── */}
        {!loading && tab === 'home' && (
          <div>
            {/* Welcome */}
            <div style={{ background:'linear-gradient(135deg,#2563EB,#1D4ED8)', borderRadius:16,
              padding:'20px 24px', marginBottom:16, color:'white' }}>
              <div style={{ fontSize:20, fontWeight:800, marginBottom:4 }}>
                Hello, {disp.name?.split(' ')[0]} 👋
              </div>
              <div style={{ fontSize:13, opacity:0.85 }}>
                Flat {disp.flat} · {profile?.society_name || resident?.society || 'Your Society'}
              </div>
              {profile?.city && (
                <div style={{ fontSize:12, opacity:0.7, marginTop:2 }}>
                  {profile.city}, {profile.state}
                </div>
              )}
            </div>

            {/* Summary cards */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:16 }}>
              {[
                {
                  emoji:'💰', label:'Pending Dues',
                  value: duesSummary.pending_months > 0 ? fmt(duesSummary.total_pending) : 'All Paid ✓',
                  color: duesSummary.pending_months > 0 ? '#DC2626' : '#16A34A',
                  sub: duesSummary.pending_months > 0
                    ? `${duesSummary.pending_months} month(s) due`
                    : `Last paid: ${duesSummary.last_paid || '—'}`,
                  onClick: () => setTab('dues'),
                },
                {
                  emoji:'🎫', label:'Open Complaints',
                  value: openComps.length || '0',
                  color: openComps.length > 0 ? '#D97706' : '#16A34A',
                  sub: openComps.length > 0 ? 'Awaiting resolution' : 'All resolved',
                  onClick: () => setTab('complaints'),
                },
                {
                  emoji:'📢', label:'Notices',
                  value: notices.length || '0',
                  color:'#2563EB',
                  sub: 'Latest announcements',
                  onClick: () => setTab('notices'),
                },
                {
                  emoji:'🏠', label:'Flat Members',
                  value: profile?.members || disp.members || '—',
                  color:'#7C3AED',
                  sub: `Status: ${profile?.status || 'Active'}`,
                },
              ].map(c => (
                <div key={c.label} onClick={c.onClick}
                  style={{ background:'white', borderRadius:14, padding:'16px 18px',
                    border:'1px solid #E2E8F0', boxShadow:'0 2px 8px rgba(0,0,0,0.04)',
                    cursor: c.onClick ? 'pointer' : 'default' }}>
                  <div style={{ fontSize:22, marginBottom:6 }}>{c.emoji}</div>
                  <div style={{ fontSize:20, fontWeight:800, color:c.color }}>{c.value}</div>
                  <div style={{ fontSize:12, color:'#64748B', marginTop:2 }}>{c.label}</div>
                  {c.sub && <div style={{ fontSize:11, color:'#94A3B8', marginTop:2 }}>{c.sub}</div>}
                </div>
              ))}
            </div>

            {/* Contact card */}
            {profile?.secretary_name && (
              <div style={{ background:'white', borderRadius:14, padding:'16px 18px',
                border:'1px solid #E2E8F0', boxShadow:'0 2px 8px rgba(0,0,0,0.04)' }}>
                <div style={{ fontWeight:700, fontSize:13, color:'#0F172A', marginBottom:10 }}>
                  📋 Society Contact
                </div>
                <div style={{ fontSize:13, color:'#374151' }}>
                  <b>{profile.secretary_name}</b> (Secretary)
                </div>
                {profile.secretary_phone && (
                  <div style={{ fontSize:13, color:'#64748B', marginTop:4 }}>
                    📱 {profile.secretary_phone}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── DUES TAB ─────────────────────────────────────────────────────── */}
        {!loading && tab === 'dues' && (
          <div>
            {/* Summary */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, marginBottom:16 }}>
              {[
                { label:'Total Paid',    value: fmt(duesSummary.total_paid),    color:'#16A34A' },
                { label:'Total Pending', value: fmt(duesSummary.total_pending), color:'#DC2626' },
                { label:'Paid Months',   value: duesSummary.paid_months || 0,   color:'#2563EB' },
              ].map(s => (
                <div key={s.label} style={{ background:'white', borderRadius:12, padding:'14px 16px',
                  border:'1px solid #E2E8F0', textAlign:'center' }}>
                  <div style={{ fontSize:18, fontWeight:800, color:s.color }}>{s.value}</div>
                  <div style={{ fontSize:11, color:'#64748B', marginTop:2 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {dues.length === 0 ? (
              <div style={{ background:'white', borderRadius:14, padding:32, textAlign:'center',
                border:'1px solid #E2E8F0', color:'#64748B' }}>
                No maintenance records yet.
              </div>
            ) : dues.map(d => (
              <div key={d.id} style={{ background:'white', borderRadius:12, padding:'16px 18px',
                border:'1px solid #E2E8F0', marginBottom:10,
                boxShadow:'0 2px 6px rgba(0,0,0,0.04)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                  <div>
                    <div style={{ fontWeight:700, fontSize:14, color:'#0F172A' }}>{d.month}</div>
                    <div style={{ fontSize:12, color:'#64748B', marginTop:2 }}>
                      {d.paid_on ? `Paid on: ${new Date(d.paid_on).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'})}` : 'Not yet paid'}
                    </div>
                    {d.txn_id && <div style={{ fontSize:11, color:'#94A3B8' }}>TXN: {d.txn_id}</div>}
                    {d.mode && <div style={{ fontSize:11, color:'#94A3B8' }}>Mode: {d.mode}</div>}
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:18, fontWeight:800, color:'#0F172A' }}>{fmt(d.amount)}</div>
                    <span style={{ fontSize:11, fontWeight:700, padding:'2px 10px', borderRadius:20,
                      background:(statusColor[d.status]||'#64748B')+'18',
                      color: statusColor[d.status]||'#64748B' }}>
                      {d.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── COMPLAINTS TAB ───────────────────────────────────────────────── */}
        {!loading && tab === 'complaints' && (
          <div>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
              <div style={{ fontWeight:700, fontSize:15, color:'#0F172A' }}>
                Your Complaints ({complaints.length})
              </div>
              <button onClick={() => setShowForm(true)} style={{
                background:'#2563EB', color:'white', border:'none',
                borderRadius:8, padding:'8px 16px', fontSize:13,
                fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
                + New Complaint
              </button>
            </div>

            {/* New complaint form */}
            {showForm && (
              <div style={{ background:'white', borderRadius:14, padding:20,
                border:'1px solid #E2E8F0', marginBottom:14 }}>
                <div style={{ fontWeight:700, fontSize:14, color:'#0F172A', marginBottom:14 }}>
                  Raise a New Complaint
                </div>
                {[
                  { label:'Category', key:'category', type:'select',
                    options:['general','plumbing','electrical','lift','security','cleaning','parking','other'] },
                  { label:'Priority', key:'priority', type:'select',
                    options:['Low','Medium','High','Urgent'] },
                  { label:'Title *', key:'title', type:'text', placeholder:'Brief title of the issue' },
                  { label:'Description', key:'description', type:'textarea', placeholder:'Describe the issue in detail...' },
                ].map(f => (
                  <div key={f.key} style={{ marginBottom:12 }}>
                    <label style={{ display:'block', fontSize:11, color:'#64748B', fontWeight:600,
                      marginBottom:5, textTransform:'uppercase' }}>{f.label}</label>
                    {f.type === 'select' ? (
                      <select value={form[f.key]} onChange={e => setForm({...form,[f.key]:e.target.value})}
                        style={{ width:'100%', padding:'9px 12px', border:'1.5px solid #E2E8F0',
                          borderRadius:8, fontSize:13, background:'#F8FAFC',
                          fontFamily:'inherit', outline:'none' }}>
                        {f.options.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase()+o.slice(1)}</option>)}
                      </select>
                    ) : f.type === 'textarea' ? (
                      <textarea value={form[f.key]} onChange={e => setForm({...form,[f.key]:e.target.value})}
                        placeholder={f.placeholder} rows={3}
                        style={{ width:'100%', padding:'9px 12px', border:'1.5px solid #E2E8F0',
                          borderRadius:8, fontSize:13, background:'#F8FAFC', resize:'vertical',
                          fontFamily:'inherit', outline:'none', boxSizing:'border-box' }} />
                    ) : (
                      <input value={form[f.key]} onChange={e => setForm({...form,[f.key]:e.target.value})}
                        placeholder={f.placeholder} type="text"
                        style={{ width:'100%', padding:'9px 12px', border:'1.5px solid #E2E8F0',
                          borderRadius:8, fontSize:13, background:'#F8FAFC',
                          fontFamily:'inherit', outline:'none', boxSizing:'border-box' }} />
                    )}
                  </div>
                ))}
                <div style={{ display:'flex', gap:10 }}>
                  <button onClick={submitComplaint} disabled={submitting || !form.title}
                    style={{ flex:1, padding:'11px', background:'#2563EB', color:'white',
                      border:'none', borderRadius:9, fontWeight:700, fontSize:13,
                      cursor: submitting||!form.title ? 'not-allowed':'pointer',
                      opacity: submitting||!form.title ? 0.7:1, fontFamily:'inherit' }}>
                    {submitting ? '⏳ Submitting...' : '📤 Submit Complaint'}
                  </button>
                  <button onClick={() => setShowForm(false)}
                    style={{ padding:'11px 18px', background:'#F1F5F9', color:'#64748B',
                      border:'none', borderRadius:9, fontWeight:600, fontSize:13,
                      cursor:'pointer', fontFamily:'inherit' }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {complaints.length === 0 ? (
              <div style={{ background:'white', borderRadius:14, padding:32, textAlign:'center',
                border:'1px solid #E2E8F0', color:'#64748B' }}>
                No complaints filed yet. Everything running smoothly! 🎉
              </div>
            ) : complaints.map(c => (
              <div key={c.id} style={{ background:'white', borderRadius:12, padding:'16px 18px',
                border:'1px solid #E2E8F0', marginBottom:10,
                boxShadow:'0 2px 6px rgba(0,0,0,0.04)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:6 }}>
                  <div>
                    <div style={{ fontWeight:700, fontSize:14, color:'#0F172A' }}>{c.title}</div>
                    <div style={{ fontSize:11, color:'#94A3B8', marginTop:2 }}>
                      {c.ticket_no} · {c.category} · {new Date(c.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}
                    </div>
                  </div>
                  <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:20,
                    background:(statusColor[c.status]||'#64748B')+'18',
                    color: statusColor[c.status]||'#64748B', whiteSpace:'nowrap' }}>
                    {c.status}
                  </span>
                </div>
                {c.description && <div style={{ fontSize:12, color:'#64748B' }}>{c.description}</div>}
                {c.reply_count > 0 && (
                  <div style={{ fontSize:11, color:'#7C3AED', marginTop:6, fontWeight:600 }}>
                    💬 {c.reply_count} reply(ies) from management
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── NOTICES TAB ──────────────────────────────────────────────────── */}
        {!loading && tab === 'notices' && (
          <div>
            {notices.length === 0 ? (
              <div style={{ background:'white', borderRadius:14, padding:32, textAlign:'center',
                border:'1px solid #E2E8F0', color:'#64748B' }}>
                No announcements yet.
              </div>
            ) : notices.map(n => (
              <div key={n.id}
                onClick={() => setShowNotice(showNotice?.id === n.id ? null : n)}
                style={{ background:'white', borderRadius:12, padding:'16px 18px',
                  border:'1px solid #E2E8F0', marginBottom:10,
                  boxShadow:'0 2px 6px rgba(0,0,0,0.04)', cursor:'pointer' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
                  <div style={{ flex:1, marginRight:12 }}>
                    <div style={{ fontWeight:700, fontSize:14, color:'#0F172A' }}>{n.title}</div>
                    <div style={{ fontSize:11, color:'#94A3B8', marginTop:3 }}>
                      {new Date(n.created_at).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}
                      {n.author && ` · ${n.author}`}
                    </div>
                  </div>
                  {n.type && (
                    <span style={{ fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:20,
                      background: n.type==='urgent'?'#FEF2F2': n.type==='event'?'#F0FDF4':'#EFF6FF',
                      color: n.type==='urgent'?'#DC2626': n.type==='event'?'#16A34A':'#2563EB',
                      whiteSpace:'nowrap' }}>
                      {n.type?.toUpperCase()}
                    </span>
                  )}
                </div>
                {showNotice?.id === n.id && n.content && (
                  <div style={{ marginTop:10, fontSize:13, color:'#374151', lineHeight:1.6,
                    borderTop:'1px solid #F1F5F9', paddingTop:10 }}>
                    {n.content}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── VISITORS TAB ─────────────────────────────────────────────────── */}
        {!loading && tab === 'visitors' && (
          <div>
            <div style={{ fontWeight:700, fontSize:15, color:'#0F172A', marginBottom:14 }}>
              Recent Visitors to Flat {disp.flat}
            </div>
            {visitors.length === 0 ? (
              <div style={{ background:'white', borderRadius:14, padding:32, textAlign:'center',
                border:'1px solid #E2E8F0', color:'#64748B' }}>
                No visitor records found for your flat.
              </div>
            ) : visitors.map(v => (
              <div key={v.id} style={{ background:'white', borderRadius:12, padding:'16px 18px',
                border:'1px solid #E2E8F0', marginBottom:10,
                boxShadow:'0 2px 6px rgba(0,0,0,0.04)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <div style={{ fontWeight:700, fontSize:14, color:'#0F172A' }}>
                      {v.visitor_name || v.name}
                    </div>
                    <div style={{ fontSize:12, color:'#64748B', marginTop:2 }}>
                      {v.purpose} · {v.entry_time
                        ? new Date(v.entry_time).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
                        : v.date}
                    </div>
                    {v.phone && <div style={{ fontSize:11, color:'#94A3B8' }}>📱 {v.phone}</div>}
                  </div>
                  <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:20,
                    background: v.exit_time || v.status==='Checked Out' ? '#F0FDF4':'#FEF9C3',
                    color: v.exit_time || v.status==='Checked Out' ? '#16A34A':'#D97706' }}>
                    {v.exit_time ? 'Left' : v.status || 'Inside'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
