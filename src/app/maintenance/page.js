'use client';
import { useState, useEffect } from 'react';
import apiFetch from '../../lib/api';
import { exportToCSV, exportToExcel, ExportButtons } from '../../lib/export';
import { Plus, Search, CheckCircle, Clock, AlertCircle, X, Download } from 'lucide-react';

const monthLabel = d => d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
const buildMonths = () => {
  const now = new Date();
  return Array.from({ length: 8 }, (_, i) => monthLabel(new Date(now.getFullYear(), now.getMonth() + 1 - i, 1)));
};
const MONTHS = buildMonths();
const CURRENT_MONTH = monthLabel(new Date());
const fmtDate = d => {
  if (!d) return '-';
  const x = new Date(d);
  return isNaN(x) ? '-' : x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const STATUS_CONFIG = {
  Paid:    { badge:'badge-green', icon:<CheckCircle size={12}/>, color:'var(--accent)'  },
  Pending: { badge:'badge-gold',  icon:<Clock size={12}/>,       color:'var(--gold)'    },
  Overdue: { badge:'badge-red',   icon:<AlertCircle size={12}/>, color:'var(--red)'     },
};

export default function Maintenance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [busy,    setBusy]    = useState(false);
  const [search,  setSearch]  = useState('');
  const [month,   setMonth]   = useState(CURRENT_MONTH);
  const [status,  setStatus]  = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ flat:'', name:'', month:CURRENT_MONTH, amount:2500 });

  const load = async () => {
    try {
      const res = await apiFetch('/api/maintenance');
      setRecords((res.records || []).map(r => ({
        ...r, amount: Number(r.amount) || 0, paidOn: fmtDate(r.paid_on), method: r.mode || '-',
      })));
      setError('');
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = records.filter(r => {
    const q = search.toLowerCase();
    const matchSearch = !search || (r.flat||'').toLowerCase().includes(q) || (r.name||'').toLowerCase().includes(q);
    const matchMonth  = month === 'All' || r.month === month;
    const matchStatus = status === 'All' || r.status === status;
    return matchSearch && matchMonth && matchStatus;
  });

  const run = async fn => {
    setBusy(true);
    try { await fn(); await load(); setError(''); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const markPaid = id => run(() => apiFetch(`/api/maintenance/${id}/mark-paid`, {
    method: 'PUT', body: JSON.stringify({ mode: 'Cash' }),
  }));

  const bulkGenerate = () => {
    const target = month === 'All' ? CURRENT_MONTH : month;
    if (!confirm(`Generate ${target} bills for all active tenants?`)) return;
    run(async () => {
      const res = await apiFetch('/api/maintenance/bulk-generate', {
        method: 'POST', body: JSON.stringify({ month: target, amount: 2500 }),
      });
      alert(res.message || 'Done');
    });
  };

  const addRecord = () => {
    if (!form.flat || !form.name) { setError('Flat and resident name are required.'); return; }
    run(async () => {
      await apiFetch('/api/maintenance', { method: 'POST', body: JSON.stringify(form) });
      setForm({ flat:'', name:'', month:CURRENT_MONTH, amount:2500 });
      setShowForm(false);
    });
  };

  // Prepare export data — clean column names
  const getExportData = () => filtered.map(r => ({
    'Flat No':    r.flat,
    'Resident':   r.name,
    'Month':      r.month,
    'Amount (₹)': r.amount,
    'Status':     r.status,
    'Paid On':    r.paidOn,
    'Method':     r.method,
  }));

  const stats = {
    total:     filtered.length,
    paid:      filtered.filter(r => r.status === 'Paid').length,
    pending:   filtered.filter(r => r.status === 'Pending').length,
    overdue:   filtered.filter(r => r.status === 'Overdue').length,
    collected: filtered.filter(r => r.status === 'Paid').reduce((s, r) => s + r.amount, 0),
    pending_amt: filtered.filter(r => r.status !== 'Paid').reduce((s, r) => s + r.amount, 0),
  };

  return (
    <div>
      {error && <div className="card" style={{ marginBottom:14, color:'var(--red)', fontSize:13 }}>⚠️ {error}</div>}
      {/* Top actions */}
      <div style={{ display:'flex', gap:10, marginBottom:18, alignItems:'center', flexWrap:'wrap' }}>
        <div style={{ position:'relative', maxWidth:260 }}>
          <Search size={14} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--muted)' }}/>
          <input placeholder="Search flat or name..." value={search}
            onChange={e => setSearch(e.target.value)} style={{ paddingLeft:34 }}/>
        </div>
        <select value={month} onChange={e => setMonth(e.target.value)} style={{ maxWidth:160 }}>
          <option value="All">All Months</option>
          {MONTHS.map(m => <option key={m}>{m}</option>)}
        </select>
        {['All','Paid','Pending','Overdue'].map(s => (
          <button key={s} className={`btn btn-sm ${status===s?'btn-primary':'btn-outline'}`}
            onClick={() => setStatus(s)}>{s}</button>
        ))}
        <div style={{ marginLeft:'auto', display:'flex', gap:8 }}>
          {/* Export buttons */}
          <ExportButtons
            data={getExportData()}
            filename={`maintenance_${String(month).replace(' ','_')}`}
            title={`Maintenance Report — ${month}`}
          />
          <button className="btn btn-sm" style={{ background:'rgba(124,58,237,0.1)', color:'var(--accent2)', border:'1px solid rgba(124,58,237,0.2)' }}
            onClick={bulkGenerate} disabled={busy}>
            ⚡ Bulk Generate
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
            <Plus size={14}/> Add Record
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom:20 }}>
        {[
          { label:'Total Bills',      value:stats.total,                        color:'var(--accent)',  icon:'📋' },
          { label:'Paid',             value:stats.paid,                         color:'var(--accent)',  icon:'✅' },
          { label:'Pending / Overdue',value:stats.pending + stats.overdue,      color:'var(--red)',     icon:'⚠️' },
          { label:'Amount Collected', value:`₹${stats.collected.toLocaleString()}`, color:'var(--accent)',icon:'💰' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div style={{ fontSize:28, marginBottom:6 }}>{s.icon}</div>
            <div className="stat-value" style={{ color:s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Add record form */}
      {showForm && (
        <div className="card" style={{ marginBottom:20 }}>
          <div className="card-title">
            <span>➕ Add Maintenance Record</span>
            <button onClick={() => setShowForm(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--muted)' }}><X size={18}/></button>
          </div>
          <div className="form-grid-4">
            <div className="form-row">
              <label className="field-label">Flat No.</label>
              <input placeholder="A-101" value={form.flat} onChange={e => setForm({...form,flat:e.target.value})}/>
            </div>
            <div className="form-row">
              <label className="field-label">Resident Name</label>
              <input placeholder="Full name" value={form.name} onChange={e => setForm({...form,name:e.target.value})}/>
            </div>
            <div className="form-row">
              <label className="field-label">Month</label>
              <select value={form.month} onChange={e => setForm({...form,month:e.target.value})}>
                {MONTHS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="form-row">
              <label className="field-label">Amount (₹)</label>
              <input type="number" value={form.amount} onChange={e => setForm({...form,amount:+e.target.value})}/>
            </div>
          </div>
          <button className="btn btn-primary" onClick={addRecord}>Add Record</button>
        </div>
      )}

      {/* Table */}
      <div className="card" style={{ padding:0, overflow:'hidden' }}>
        <div style={{ padding:'14px 20px', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <span style={{ fontWeight:700, fontSize:14.5, color:'var(--white)' }}>
            📋 Maintenance Records ({filtered.length})
          </span>
          <span style={{ fontSize:12, color:'var(--muted)' }}>
            Collected: <b style={{ color:'var(--accent)' }}>₹{stats.collected.toLocaleString()}</b>
            &nbsp;| Pending: <b style={{ color:'var(--red)' }}>₹{stats.pending_amt.toLocaleString()}</b>
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>{['Flat','Resident','Month','Amount','Status','Paid On','Method','Action'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign:'center', padding:'40px 0', color:'var(--muted)' }}>{loading ? 'Loading...' : 'No bills yet — click “Bulk Generate” to create this month’s bills for all tenants, or add a record.'}</td></tr>
              )}
              {filtered.map(r => {
                const sc = STATUS_CONFIG[r.status] || STATUS_CONFIG.Pending;
                return (
                  <tr key={r.id}>
                    <td><span className="badge badge-blue" style={{ fontWeight:700 }}>{r.flat}</span></td>
                    <td style={{ fontWeight:600 }}>{r.name}</td>
                    <td style={{ fontSize:13, color:'var(--muted)' }}>{r.month}</td>
                    <td style={{ fontWeight:700, color:'var(--accent)' }}>₹{r.amount.toLocaleString()}</td>
                    <td>
                      <span className={`badge ${sc.badge}`} style={{ display:'flex', alignItems:'center', gap:4, width:'fit-content' }}>
                        {sc.icon} {r.status}
                      </span>
                    </td>
                    <td style={{ fontSize:12, color:'var(--muted)' }}>{r.paidOn}</td>
                    <td style={{ fontSize:12, color:'var(--muted)' }}>{r.method}</td>
                    <td>
                      {r.status !== 'Paid' && (
                        <button className="btn btn-sm" style={{ background:'rgba(22,163,74,0.1)', color:'var(--accent)', border:'1px solid rgba(22,163,74,0.2)', fontSize:11 }}
                          onClick={() => markPaid(r.id)} disabled={busy}>
                          <CheckCircle size={12}/> Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
