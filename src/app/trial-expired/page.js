'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function TrialExpiredPage() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    // If no token exists, this is a direct URL hit — not a real expired session.
    // Redirect to home so the login page handles auth.
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/');
      return;
    }
    setChecking(false);
  }, [router]);

  if (checking) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#0F172A',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }} />
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, fontFamily: 'DM Sans, system-ui, sans-serif',
    }}>
      <div style={{
        background: 'white', borderRadius: 20, padding: '48px 40px',
        maxWidth: 480, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        textAlign: 'center',
      }}>
        {/* Icon */}
        <div style={{
          width: 72, height: 72,
          background: 'linear-gradient(135deg, #FEF3C7, #FDE68A)',
          borderRadius: 20, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 36,
          margin: '0 auto 24px',
        }}>⏰</div>

        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0F172A', margin: '0 0 12px' }}>
          Your Trial Has Ended
        </h1>
        <p style={{ fontSize: 14, color: '#64748B', margin: '0 0 32px', lineHeight: 1.7 }}>
          Your 30-day free trial for <strong>SocietyPro</strong> has expired.
          Upgrade to a paid plan to continue managing your society without interruption.
        </p>

        {/* Plan cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28 }}>
          {[
            { name: 'Starter', price: '₹25/flat', color: '#2563EB', desc: 'Up to 50 flats' },
            { name: 'Standard', price: '₹35/flat', color: '#7C3AED', desc: 'Up to 200 flats', popular: true },
          ].map(p => (
            <div key={p.name} style={{
              border: `2px solid ${p.popular ? p.color : '#E2E8F0'}`,
              borderRadius: 12, padding: '14px 12px', position: 'relative',
            }}>
              {p.popular && (
                <div style={{
                  position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)',
                  background: p.color, color: 'white', fontSize: 10, fontWeight: 700,
                  padding: '2px 10px', borderRadius: 20,
                }}>POPULAR</div>
              )}
              <div style={{ fontWeight: 800, fontSize: 15, color: '#0F172A' }}>{p.name}</div>
              <div style={{ fontWeight: 700, fontSize: 18, color: p.color, margin: '4px 0' }}>{p.price}</div>
              <div style={{ fontSize: 11, color: '#64748B' }}>{p.desc}</div>
            </div>
          ))}
        </div>

        <button
          onClick={() => router.push('/pricing')}
          style={{
            width: '100%', padding: '14px',
            background: 'linear-gradient(135deg, #2563EB, #1D4ED8)',
            color: 'white', border: 'none', borderRadius: 10,
            fontWeight: 700, fontSize: 15, cursor: 'pointer',
            fontFamily: 'inherit', marginBottom: 12,
            boxShadow: '0 4px 16px rgba(37,99,235,0.3)',
          }}
        >
          🚀 Upgrade Now — View Plans
        </button>

        <button
          onClick={() => {
            localStorage.clear();
            sessionStorage.clear();
            const exp = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
            document.cookie = `token=; ${exp}`;
            document.cookie = `userType=; ${exp}`;
            router.push('/');
          }}
          style={{
            width: '100%', padding: '12px',
            background: 'transparent', color: '#64748B',
            border: '1px solid #E2E8F0', borderRadius: 10,
            fontWeight: 600, fontSize: 13, cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          ← Back to Login
        </button>

        <div style={{ marginTop: 20, fontSize: 12, color: '#94A3B8' }}>
          Questions? Contact us at{' '}
          <a href="mailto:support@societyproapp.com" style={{ color: '#2563EB', fontWeight: 700 }}>
            support@societyproapp.com
          </a>
        </div>
      </div>
    </div>
  );
}
