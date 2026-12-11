'use client';

export default function Offline() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: 24,
      fontFamily: 'DM Sans, system-ui, sans-serif',
      background: 'linear-gradient(135deg,#0F172A,#1E293B)',
    }}>
      <div style={{ textAlign: 'center', color: 'white' }}>
        <div style={{
          width: 80, height: 80, borderRadius: 24, background: '#1E293B',
          border: '2px solid #334155', display: 'flex', alignItems: 'center',
          justifyContent: 'center', margin: '0 auto 24px', fontSize: 36,
        }}>📡</div>
        <h1 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 12px' }}>
          You're Offline
        </h1>
        <p style={{ fontSize: 14, color: '#94A3B8', margin: '0 0 28px', lineHeight: 1.6 }}>
          No internet connection right now.<br />
          Please check your network and try again.
        </p>
        <button
          onClick={() => window.location.reload()}
          style={{
            padding: '12px 28px', background: '#2563EB', color: 'white',
            border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 14,
            cursor: 'pointer', fontFamily: 'inherit',
          }}
        >
          🔄 Try Again
        </button>
      </div>
    </div>
  );
}
