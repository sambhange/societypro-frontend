'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const ACCESS_CODE = 'DEMO2025';

export default function DemoPage() {
  const router = useRouter();
  const [copiedKey, setCopiedKey] = useState('');
  const [code, setCode]           = useState('');
  const [unlocked, setUnlocked]   = useState(false);
  const [error, setError]         = useState('');

  const unlock = () => {
    if (code.trim().toUpperCase() === ACCESS_CODE) {
      setUnlocked(true);
      setError('');
    } else {
      setError('Invalid access code. Please contact us at support@societyproapp.com');
    }
  };

  const copy = (text, key) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const CopyBtn = ({ text, label }) => (
    <button
      onClick={() => copy(text, label)}
      style={{
        background: copiedKey === label ? '#16A34A' : '#EFF6FF',
        color: copiedKey === label ? '#fff' : '#2563EB',
        border: 'none', borderRadius: 6, padding: '3px 10px',
        fontSize: 11, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s',
        fontFamily: 'inherit',
      }}
    >
      {copiedKey === label ? '✓ Copied' : 'Copy'}
    </button>
  );

  const CredRow = ({ label, value, copyKey }) => (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '10px 0', borderBottom: '1px solid #F1F5F9',
    }}>
      <span style={{ fontSize: 13, color: '#64748B' }}>{label}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: '#0F172A', fontFamily: 'monospace' }}>{value}</span>
        <CopyBtn text={value} label={copyKey} />
      </div>
    </div>
  );

  // ── Access gate ─────────────────────────────────────────────────────────────
  if (!unlocked) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg,#0F172A 0%,#1E293B 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24, fontFamily: 'DM Sans, system-ui, sans-serif',
      }}>
        <div style={{
          background: 'white', borderRadius: 20, padding: '40px 36px',
          maxWidth: 420, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          textAlign: 'center',
        }}>
          {/* Logo */}
          <div style={{
            width: 64, height: 64, background: 'linear-gradient(135deg,#2563EB,#1D4ED8)',
            borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 30, margin: '0 auto 20px', boxShadow: '0 8px 24px rgba(37,99,235,0.3)',
          }}>🏢</div>

          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0F172A', margin: '0 0 8px' }}>
            SocietyPro Live Demo
          </h2>
          <p style={{ fontSize: 13, color: '#64748B', margin: '0 0 28px', lineHeight: 1.6 }}>
            This is a private demo environment. Enter the access code shared by our team to continue.
          </p>

          <input
            type="text"
            value={code}
            onChange={e => { setCode(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && unlock()}
            placeholder="Enter access code"
            style={{
              width: '100%', padding: '12px 16px', border: `1.5px solid ${error ? '#FCA5A5' : '#E2E8F0'}`,
              borderRadius: 10, fontSize: 15, fontWeight: 700, letterSpacing: '0.1em',
              textAlign: 'center', outline: 'none', boxSizing: 'border-box',
              fontFamily: 'monospace', color: '#0F172A', background: error ? '#FEF2F2' : '#F8FAFC',
            }}
          />

          {error && (
            <div style={{ fontSize: 12, color: '#DC2626', marginTop: 8, fontWeight: 600 }}>{error}</div>
          )}

          <button
            onClick={unlock}
            style={{
              width: '100%', marginTop: 16, padding: '13px',
              background: 'linear-gradient(135deg,#2563EB,#1D4ED8)',
              color: 'white', border: 'none', borderRadius: 10,
              fontWeight: 700, fontSize: 15, cursor: 'pointer',
              fontFamily: 'inherit', boxShadow: '0 4px 16px rgba(37,99,235,0.3)',
            }}
          >
            Unlock Demo →
          </button>

          <div style={{ marginTop: 24, fontSize: 12, color: '#94A3B8' }}>
            Don't have an access code?{' '}
            <a href="mailto:support@societyproapp.com" style={{ color: '#2563EB', fontWeight: 700 }}>
              Contact us
            </a>
            {' '}or{' '}
            <span
              onClick={() => router.push('/register')}
              style={{ color: '#2563EB', fontWeight: 700, cursor: 'pointer' }}
            >
              start your free trial
            </span>
          </div>
        </div>
      </div>
    );
  }

  // ── Demo content (shown after unlock) ───────────────────────────────────────
  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #EFF6FF 0%, #F8FAFC 50%, #F0FDF4 100%)',
      fontFamily: 'DM Sans, system-ui, sans-serif',
    }}>
      {/* Header */}
      <div style={{
        background: 'white', borderBottom: '1px solid #E2E8F0',
        padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, background: '#2563EB', borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
          }}>🏢</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, color: '#0F172A' }}>SocietyPro</div>
            <div style={{ fontSize: 11, color: '#64748B' }}>Live Demo</div>
          </div>
        </div>
        <button onClick={() => router.push('/register')} style={{
          background: '#2563EB', color: 'white', border: 'none', borderRadius: 8,
          padding: '8px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer',
          fontFamily: 'inherit',
        }}>
          Register Your Society →
        </button>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 20px' }}>

        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: '#DCFCE7', color: '#16A34A', borderRadius: 20,
            padding: '4px 16px', fontSize: 12, fontWeight: 700, marginBottom: 16,
          }}>
            ✅ Demo Unlocked — Use credentials below
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#0F172A', margin: '0 0 12px', lineHeight: 1.2 }}>
            Try SocietyPro for Free
          </h1>
          <p style={{ fontSize: 16, color: '#64748B', margin: 0, maxWidth: 500, marginInline: 'auto' }}>
            Explore the full platform as a Society Admin or as a Resident.
          </p>
        </div>

        {/* Two demo cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, marginBottom: 40 }}>

          {/* Society Admin Demo */}
          <div style={{
            background: 'white', borderRadius: 20, overflow: 'hidden',
            boxShadow: '0 4px 24px rgba(0,0,0,0.08)', border: '1px solid #E2E8F0',
          }}>
            <div style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)', padding: '24px', color: 'white' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🏛️</div>
              <div style={{ fontWeight: 800, fontSize: 20, marginBottom: 4 }}>Society Admin</div>
              <div style={{ fontSize: 13, opacity: 0.85 }}>Manage your entire society from one dashboard</div>
            </div>

            <div style={{ padding: '24px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
                Demo Credentials
              </div>
              <CredRow label="Email"    value="demo@societyproapp.com" copyKey="admin-email" />
              <CredRow label="Password" value="Demo@12345"             copyKey="admin-pass"  />

              <div style={{ margin: '20px 0 12px', fontSize: 12, color: '#64748B', fontWeight: 600 }}>WHAT YOU CAN DO:</div>
              {['📊 Dashboard with live stats','👥 Manage residents & flats','💰 Track maintenance payments',
                '📢 Post announcements','🔧 Handle complaints','🗳️ Run polls','🅿️ Manage parking','📁 Society documents',
              ].map(f => <div key={f} style={{ fontSize: 13, color: '#374151', padding: '4px 0' }}>{f}</div>)}

              <button onClick={() => router.push('/')} style={{
                width: '100%', marginTop: 20, padding: '13px',
                background: '#2563EB', color: 'white', border: 'none',
                borderRadius: 10, fontWeight: 700, fontSize: 14,
                cursor: 'pointer', fontFamily: 'inherit',
              }}>
                → Login as Admin
              </button>
            </div>
          </div>

          {/* Resident Demo */}
          <div style={{
            background: 'white', borderRadius: 20, overflow: 'hidden',
            boxShadow: '0 4px 24px rgba(0,0,0,0.08)', border: '1px solid #E2E8F0',
          }}>
            <div style={{ background: 'linear-gradient(135deg, #16A34A, #15803D)', padding: '24px', color: 'white' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🏠</div>
              <div style={{ fontWeight: 800, fontSize: 20, marginBottom: 4 }}>Resident / Flat Owner</div>
              <div style={{ fontSize: 13, opacity: 0.85 }}>View dues, raise complaints, read notices</div>
            </div>

            <div style={{ padding: '24px' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
                Demo Residents
              </div>

              {[
                { name: 'Rahul Sharma', flat: 'A-101', email: 'rahul@example.com' },
                { name: 'Priya Patel',  flat: 'A-102', email: 'priya@example.com' },
                { name: 'Amit Kumar',   flat: 'B-201', email: 'amit@example.com'  },
              ].map((r, i) => (
                <div key={i} style={{
                  background: '#F8FAFC', borderRadius: 10, padding: '12px 14px',
                  marginBottom: 10, border: '1px solid #E2E8F0',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: '#0F172A' }}>{r.name}</div>
                      <div style={{ fontSize: 11, color: '#64748B' }}>Flat {r.flat} · Password: <b>{r.flat}</b></div>
                    </div>
                    <span style={{ background: '#DCFCE7', color: '#16A34A', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20 }}>Active</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, color: '#64748B', fontFamily: 'monospace' }}>{r.email}</span>
                    <CopyBtn text={r.email} label={`res-${i}`} />
                  </div>
                </div>
              ))}

              <div style={{ fontSize: 12, color: '#64748B', fontWeight: 600, marginBottom: 8, marginTop: 8 }}>WHAT RESIDENTS CAN DO:</div>
              {['📋 View maintenance dues & history','🔧 Raise & track complaints',
                '📢 Read announcements','👀 Check visitor log',
              ].map(f => <div key={f} style={{ fontSize: 13, color: '#374151', padding: '4px 0' }}>{f}</div>)}

              <button onClick={() => router.push('/resident-login')} style={{
                width: '100%', marginTop: 20, padding: '13px',
                background: '#16A34A', color: 'white', border: 'none',
                borderRadius: 10, fontWeight: 700, fontSize: 14,
                cursor: 'pointer', fontFamily: 'inherit',
              }}>
                → Login as Resident
              </button>
            </div>
          </div>
        </div>

        {/* CTA strip */}
        <div style={{
          background: 'white', borderRadius: 16, padding: '24px 32px',
          border: '1px solid #E2E8F0', textAlign: 'center',
        }}>
          <div style={{ fontWeight: 800, fontSize: 18, color: '#0F172A', marginBottom: 8 }}>
            Ready to manage your society?
          </div>
          <div style={{ fontSize: 13, color: '#64748B', marginBottom: 20 }}>
            Start your 30-day free trial. No credit card required. Setup in 2 minutes.
          </div>
          <button onClick={() => router.push('/register')} style={{
            background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
            color: 'white', border: 'none', borderRadius: 10,
            padding: '14px 36px', fontSize: 15, fontWeight: 700,
            cursor: 'pointer', fontFamily: 'inherit',
            boxShadow: '0 4px 16px rgba(37,99,235,0.3)',
          }}>
            🚀 Register Your Society — Free 30-Day Trial
          </button>
        </div>
      </div>
    </div>
  );
}
