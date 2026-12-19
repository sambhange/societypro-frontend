'use client';
import { useState, useEffect } from 'react';
import apiFetch from '../../lib/api';
import { CreditCard, Smartphone, Banknote, CheckCircle, AlertCircle, Clock, Download, X } from 'lucide-react';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [showUPI, setShowUPI] = useState(null);

  const fmt = d => { const x = d ? new Date(d) : null; return x && !isNaN(x) ? x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'; };
  const load = async () => {
    try {
      const res = await apiFetch('/api/maintenance');
      setPayments((res.records || []).map(r => ({
        id: r.id, flat: r.flat, name: r.name || '-', amount: Number(r.amount) || 0, month: r.month,
        status: r.status === 'Paid' ? 'Success' : r.status,
        date: fmt(r.paid_on), mode: r.mode || '-', txnId: r.txn_id || '-',
      })));
      setError('');
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const markPaid = async (id, mode) => {
    try {
      await apiFetch(`/api/maintenance/${id}/mark-paid`, { method: 'PUT', body: JSON.stringify({ mode }) });
      await load();
    } catch (e) { setError(e.message); }
  };

  const statusColor  = s => s === 'Success' ? 'var(--accent)' : s === 'Overdue' ? 'var(--red)' : 'var(--gold)';
  const statusBadge  = s => s === 'Success' ? 'badge-green' : s === 'Overdue' ? 'badge-red' : 'badge-gold';
  const modeIcon = m => m === 'UPI' ? <Smartphone size={14} /> : m === 'Cash' ? <Banknote size={14} /> : <CreditCard size={14} />;

  const filtered = payments.filter(p => filter === 'All' || p.status === filter);
  const collected = payments.filter(p => p.status === 'Success').reduce((s, p) => s + p.amount, 0);
  const pending   = payments.filter(p => p.status !== 'Success').reduce((s, p) => s + p.amount, 0);

  const handlePayNow = async (id) => { await markPaid(id, 'UPI'); setShowUPI(null); };

  return (
    <div>
      {error && <div className="card" style={{ marginBottom:14, color:'var(--red)', fontSize:13 }}>⚠️ {error}</div>}
      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 18, alignItems: 'center', flexWrap: 'wrap' }}>
        {['All', 'Success', 'Pending', 'Overdue'].map(f => (
          <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
        <button className="btn btn-gold btn-sm" style={{ marginLeft: 'auto' }}><Download size={14} /> Export Statement</button>
      </div>

      {/* Summary cards */}
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Collected',  value: `₹${collected.toLocaleString()}`,  badge: `${payments.filter(p=>p.status==='Success').length} payments`,   color: 'var(--accent)',  icon: '✅' },
          { label: 'Pending Amount',   value: `₹${pending.toLocaleString()}`,     badge: `${payments.filter(p=>p.status!=='Success').length} flats`,        color: 'var(--gold)',    icon: '⏳' },
          { label: 'UPI Transactions', value: `${payments.filter(p=>p.mode==='UPI').length}`,  badge: 'via Razorpay',             color: 'var(--accent2)', icon: '📱' },
          { label: 'Cash Payments',    value: `${payments.filter(p=>p.mode==='Cash').length}`, badge: 'manually recorded',        color: 'var(--muted)',   icon: '💵' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ fontSize: 22, color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-badge" style={{ background: `${s.color}20`, color: s.color }}>{s.badge}</div>
          </div>
        ))}
      </div>

      {/* UPI/Razorpay info banner */}
      <div className="announce-banner announce-info" style={{ marginBottom: 20 }}>
        <span style={{ fontSize: 22 }}>💳</span>
        <div>
          <div style={{ fontWeight: 700, color: 'var(--white)', marginBottom: 4 }}>Razorpay + UPI Integration Ready</div>
          <div style={{ fontSize: 13, color: 'var(--muted)' }}>
            Connect your Razorpay account to enable online UPI, card, and net banking payments. Tenants can pay directly from the mobile app.
            <span style={{ color: 'var(--accent2)', fontWeight: 600, marginLeft: 8, cursor: 'pointer' }}>Configure now →</span>
          </div>
        </div>
      </div>

      {/* Payments table */}
      <div className="card">
        <div className="card-title">
          <span>💰 Payment History</span>
          <span className="tag">All months</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>{['Flat', 'Tenant', 'Amount', 'Date', 'Mode', 'Status', 'Txn ID', 'Action'].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign:'center', padding:'40px 0', color:'var(--muted)' }}>{loading ? 'Loading...' : 'No payments yet. Bills appear here after you generate maintenance bills.'}</td></tr>
              )}
              {filtered.map(p => (
                <tr key={p.id}>
                  <td><span className="badge badge-blue" style={{ fontWeight: 700 }}>{p.flat}</span></td>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td style={{ fontWeight: 700, color: 'var(--white)' }}>₹{p.amount.toLocaleString()}</td>
                  <td style={{ color: 'var(--muted)', fontSize: 13 }}>{p.date}</td>
                  <td>
                    {p.mode !== '-' && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: 'var(--muted)' }}>
                        {modeIcon(p.mode)} {p.mode}
                      </span>
                    )}
                  </td>
                  <td><span className={`badge ${statusBadge(p.status)}`}>{p.status}</span></td>
                  <td style={{ color: 'var(--muted)', fontSize: 12, fontFamily: 'monospace' }}>{p.txnId}</td>
                  <td>
                    {p.status === 'Success' && (
                      <button className="btn btn-outline btn-sm">Receipt</button>
                    )}
                    {p.status !== 'Success' && (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-primary btn-sm" onClick={() => setShowUPI(p)}>
                          <Smartphone size={13} /> Pay via UPI
                        </button>
                        <button className="btn btn-sm" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--gold)', border: 'none' }}
                          onClick={() => markPaid(p.id, 'Cash')}>
                          Cash
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 32, marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)', fontSize: 13 }}>
          <span>Collected: <strong style={{ color: 'var(--accent)' }}>₹{collected.toLocaleString()}</strong></span>
          <span>Pending: <strong style={{ color: 'var(--red)' }}>₹{pending.toLocaleString()}</strong></span>
          <span>Total: <strong style={{ color: 'var(--white)' }}>₹{(collected + pending).toLocaleString()}</strong></span>
        </div>
      </div>

      {/* UPI payment modal */}
      {showUPI && (
        <div className="modal-overlay" onClick={() => setShowUPI(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--white)' }}>UPI Payment</div>
              <button onClick={() => setShowUPI(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}><X size={20} /></button>
            </div>

            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              {/* Fake QR */}
              <div style={{ width: 160, height: 160, margin: '0 auto 16px', background: 'var(--border)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>
                📱
              </div>
              <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>Scan & Pay via UPI</div>
              <div style={{ fontWeight: 800, fontSize: 24, color: 'var(--accent)', marginBottom: 8 }}>₹{showUPI.amount.toLocaleString()}</div>
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                {showUPI.name} · Flat {showUPI.flat} · {showUPI.month} Maintenance
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>Online UPI collection needs a connected Razorpay account. Use this to record a UPI payment you already received.</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, margin: '16px 0' }}>
              {['GPay', 'PhonePe', 'Paytm'].map(app => (
                <button key={app} className="btn" style={{ background: 'rgba(59,130,246,0.15)', color: 'var(--accent2)', border: 'none', justifyContent: 'center', fontSize: 12, padding: '8px 0' }}>
                  {app === 'GPay' ? '💳' : app === 'PhonePe' ? '📲' : '💰'} {app}
                </button>
              ))}
            </div>

            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} onClick={() => handlePayNow(showUPI.id)}>
              <CheckCircle size={15} /> Record UPI Payment Received
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
