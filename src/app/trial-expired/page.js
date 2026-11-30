'use client';
import { useRouter } from 'next/navigation';

export default function TrialExpired() {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.clear();
    document.cookie.split(';').forEach(c => {
      document.cookie = c.replace(/^ +/, '').replace(/=.*/, '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/');
    });
    router.push('/');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg,#FFF7ED 0%,#F8FAFC 50%,#FEF2F2 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, fontFamily: 'DM Sans, system-ui, sans-serif',
    }}>
      <div style={{ width: '100%', maxWidth: 520, textAlign: 'center' }}>

        {/* Icon */}
        <div style={{
          width: 80, height: 80, background: 'linear-gradient(135deg,#F97316,#EF4444)',
          borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px', boxShadow: '0 8px 32px rgba(239,68,68,0.3)', fontSize: 36,
        }}>⏰</div>

        <h1 style={{ fontSize: 28, fontWeight: 800, color: '#0F172A', margin: '0 0 12px' }}>
          Your Free Trial Has Ended
        </h1>
        <p style={{ fontSize: 15, color: '#64748B', margin: '0 0 32px', lineHeight: 1.6 }}>
          Your 30-day free trial period is over. All your data is safe and secure.
          Contact SocietyPro to activate your subscription and continue managing your society.
        </p>

        {/* Contact card */}
        <div style={{
          background: 'white', borderRadius: 16, padding: '28px',
          boxShadow: '0 4px 24px rgba(0,0,0,0.08)', border: '1px solid #E2E8F0',
          marginBottom: 24, textAlign: 'left',
        }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: '#0F172A', marginBottom: 16 }}>
            📞 Contact SocietyPro Team
          </div>

          {[
            { icon: '📧', label: 'Email', value: 'support@societyproapp.com' },
            { icon: '📱', label: 'WhatsApp', value: '+91 98765 43210' },
            { icon: '🌐', label: 'Website', value: 'societyproapp.com' },
          ].map(({ icon, label, value }) => (
            <div key={label} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 0', borderBottom: '1px solid #F1F5F9',
            }}>
              <span style={{ fontSize: 18 }}>{icon}</span>
              <div>
                <div style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600 }}>{label}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#0F172A' }}>{value}</div>
              </div>
            </div>
          ))}

          {/* Plans summary */}
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#64748B', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Our Plans
            </div>
            {[
              { name: 'Starter',  price: '₹25/flat/month', limit: 'Up to 50 flats',   color: '#2563EB' },
              { name: 'Standard', price: '₹35/flat/month', limit: 'Up to 200 flats',  color: '#7C3AED' },
              { name: 'Premium',  price: '₹50/flat/month', limit: 'Unlimited flats',  color: '#D97706' },
            ].map(p => (
              <div key={p.name} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '8px 12px', borderRadius: 8, marginBottom: 6,
                background: '#F8FAFC', border: '1px solid #E2E8F0',
              }}>
                <div>
                  <span style={{ fontWeight: 700, fontSize: 13, color: p.color }}>{p.name}</span>
                  <span style={{ fontSize: 12, color: '#64748B', marginLeft: 8 }}>{p.limit}</span>
                </div>
                <span style={{ fontWeight: 700, fontSize: 13, color: '#0F172A' }}>{p.price}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button
            onClick={handleLogout}
            style={{
              padding: '11px 24px', background: 'white', color: '#64748B',
              border: '1.5px solid #E2E8F0', borderRadius: 10, fontWeight: 600,
              fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
            }}
          >
            ← Back to Login
          </button>
          <a
            href="mailto:support@societyproapp.com?subject=SocietyPro Subscription - Trial Ended"
            style={{
              padding: '11px 24px', background: 'linear-gradient(135deg,#2563EB,#1D4ED8)',
              color: 'white', border: 'none', borderRadius: 10, fontWeight: 700,
              fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'none',
              display: 'inline-block',
            }}
          >
            📧 Contact Us to Activate
          </a>
        </div>

        <div style={{ marginTop: 20, fontSize: 12, color: '#94A3B8' }}>
          Your data is preserved for 90 days after trial expiry.
        </div>
      </div>
    </div>
  );
}
