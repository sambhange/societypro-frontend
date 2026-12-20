'use client';

export default function ComingSoon({ icon = '🚧', title, description }) {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '60px 24px', maxWidth: 560, margin: '40px auto' }}>
      <div style={{ fontSize: 48, marginBottom: 14 }}>{icon}</div>
      <div style={{ fontWeight: 800, fontSize: 20, color: 'var(--white)', marginBottom: 8 }}>{title}</div>
      <div style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6, marginBottom: 18 }}>
        {description || 'This feature is being finished and will be available soon.'}
      </div>
      <span className="badge badge-gold" style={{ padding: '5px 14px', fontSize: 12 }}>Coming soon</span>
    </div>
  );
}
