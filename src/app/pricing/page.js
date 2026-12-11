'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const PLANS = [
  {
    slug: 'starter', name: 'Starter', price: 25, color: '#2563EB', bg: '#EFF6FF',
    icon: '🏠', tagline: 'Perfect for small societies',
    maxFlats: 50, maxLabel: 'Up to 50 flats',
    features: [
      { text: 'Dashboard & Reports',         yes: true  },
      { text: 'Tenant Management',           yes: true  },
      { text: 'Maintenance Billing',         yes: true  },
      { text: 'Announcements & Notices',     yes: true  },
      { text: 'Meetings & Minutes',          yes: true  },
      { text: 'Photo Gallery',              yes: true  },
      { text: 'Resident Portal',            yes: true  },
      { text: 'Visitor Log',               yes: false },
      { text: 'Parking Management',         yes: false },
      { text: 'Complaints Tracker',         yes: false },
      { text: 'Community Forum & Polls',    yes: false },
      { text: 'Committee Management',       yes: false },
      { text: 'File Repository',            yes: false },
      { text: 'Facility Booking',           yes: false },
      { text: 'SMS Alerts',                yes: false },
      { text: 'Priority Support',           yes: false },
    ],
  },
  {
    slug: 'standard', name: 'Standard', price: 40, color: '#7C3AED', bg: '#F5F3FF',
    icon: '🏢', tagline: 'For mid-size cooperative societies', popular: true,
    maxFlats: 200, maxLabel: 'Up to 200 flats',
    features: [
      { text: 'Dashboard & Reports',         yes: true  },
      { text: 'Tenant Management',           yes: true  },
      { text: 'Maintenance Billing',         yes: true  },
      { text: 'Announcements & Notices',     yes: true  },
      { text: 'Meetings & Minutes',          yes: true  },
      { text: 'Photo Gallery',              yes: true  },
      { text: 'Resident Portal',            yes: true  },
      { text: 'Visitor Log',               yes: true  },
      { text: 'Parking Management',         yes: true  },
      { text: 'Complaints Tracker',         yes: true  },
      { text: 'Community Forum & Polls',    yes: true  },
      { text: 'Committee Management',       yes: true  },
      { text: 'File Repository',            yes: true  },
      { text: 'Facility Booking',           yes: false },
      { text: 'SMS Alerts',                yes: false },
      { text: 'Priority Support',           yes: false },
    ],
  },
  {
    slug: 'premium', name: 'Premium', price: 60, color: '#D97706', bg: '#FFFBEB',
    icon: '🏙️', tagline: 'For large societies & townships',
    maxFlats: null, maxLabel: 'Unlimited flats',
    features: [
      { text: 'Dashboard & Reports',         yes: true  },
      { text: 'Tenant Management',           yes: true  },
      { text: 'Maintenance Billing',         yes: true  },
      { text: 'Announcements & Notices',     yes: true  },
      { text: 'Meetings & Minutes',          yes: true  },
      { text: 'Photo Gallery',              yes: true  },
      { text: 'Resident Portal',            yes: true  },
      { text: 'Visitor Log',               yes: true  },
      { text: 'Parking Management',         yes: true  },
      { text: 'Complaints Tracker',         yes: true  },
      { text: 'Community Forum & Polls',    yes: true  },
      { text: 'Committee Management',       yes: true  },
      { text: 'File Repository',            yes: true  },
      { text: 'Facility Booking',           yes: true  },
      { text: 'SMS Alerts',                yes: true  },
      { text: 'Priority Support',           yes: true  },
    ],
  },
];

export default function PricingPage() {
  const router = useRouter();
  const [flats, setFlats] = useState(100);

  const monthly = (plan) => plan.price * flats;
  const yearly  = (plan) => Math.round(plan.price * flats * 12 * 0.85); // 15% annual discount

  return (
    <div style={{ minHeight: '100vh', background: '#F8FAFC', fontFamily: 'DM Sans, system-ui, sans-serif' }}>

      {/* Header */}
      <div style={{ background: 'white', borderBottom: '1px solid #E2E8F0', padding: '16px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => router.push('/')}>
          <div style={{ width: 36, height: 36, background: '#2563EB', borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🏢</div>
          <div style={{ fontWeight: 800, fontSize: 16, color: '#0F172A' }}>SocietyPro</div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => router.push('/demo')} style={{
            padding: '8px 18px', background: '#F1F5F9', color: '#374151',
            border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            Try Demo
          </button>
          <button onClick={() => router.push('/register')} style={{
            padding: '8px 18px', background: '#2563EB', color: 'white',
            border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            Start Free Trial →
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '48px 20px' }}>

        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ display: 'inline-block', background: '#EFF6FF', color: '#2563EB',
            borderRadius: 20, padding: '4px 16px', fontSize: 12, fontWeight: 700,
            marginBottom: 16, letterSpacing: '0.05em' }}>
            💰 SIMPLE, TRANSPARENT PRICING
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#0F172A', margin: '0 0 12px', lineHeight: 1.2 }}>
            Pay only for the flats you manage
          </h1>
          <p style={{ fontSize: 16, color: '#64748B', margin: '0 0 32px' }}>
            No hidden fees. No setup cost. Cancel anytime. 30-day free trial included.
          </p>

          {/* Flat calculator */}
          <div style={{ background: 'white', borderRadius: 16, padding: '24px 32px',
            border: '1px solid #E2E8F0', display: 'inline-block', minWidth: 360,
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#64748B', marginBottom: 12 }}>
              🏠 How many flats in your society?
            </div>
            <input
              type="range" min={10} max={500} step={10} value={flats}
              onChange={e => setFlats(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#2563EB', marginBottom: 8 }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#94A3B8', marginBottom: 4 }}>
              <span>10</span><span>500+</span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#0F172A' }}>
              {flats} flats selected
            </div>
          </div>
        </div>

        {/* Plan cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginBottom: 48 }}>
          {PLANS.map(plan => {
            const disabled = plan.maxFlats && flats > plan.maxFlats;
            return (
              <div key={plan.slug} style={{
                background: 'white', borderRadius: 20, overflow: 'hidden',
                border: plan.popular ? `2px solid ${plan.color}` : '1px solid #E2E8F0',
                boxShadow: plan.popular ? `0 8px 32px ${plan.color}25` : '0 2px 12px rgba(0,0,0,0.06)',
                opacity: disabled ? 0.5 : 1,
                position: 'relative',
              }}>
                {plan.popular && (
                  <div style={{ background: plan.color, color: 'white', textAlign: 'center',
                    padding: '6px', fontSize: 11, fontWeight: 800, letterSpacing: '0.08em' }}>
                    ⭐ MOST POPULAR
                  </div>
                )}

                {/* Plan header */}
                <div style={{ background: plan.bg, padding: '24px', borderBottom: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{plan.icon}</div>
                  <div style={{ fontWeight: 800, fontSize: 20, color: '#0F172A' }}>{plan.name}</div>
                  <div style={{ fontSize: 12, color: '#64748B', marginTop: 2 }}>{plan.tagline}</div>

                  <div style={{ marginTop: 16 }}>
                    <span style={{ fontSize: 36, fontWeight: 800, color: plan.color }}>₹{plan.price}</span>
                    <span style={{ fontSize: 13, color: '#64748B' }}>/flat/month</span>
                  </div>

                  <div style={{ marginTop: 8, padding: '8px 12px', background: 'white',
                    borderRadius: 8, border: `1px solid ${plan.color}30` }}>
                    <div style={{ fontSize: 11, color: '#64748B' }}>For {flats} flats</div>
                    <div style={{ fontWeight: 800, fontSize: 18, color: '#0F172A' }}>
                      ₹{(plan.price * flats).toLocaleString()}<span style={{ fontSize: 12, fontWeight: 500, color: '#64748B' }}>/month</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#16A34A', fontWeight: 600, marginTop: 2 }}>
                      ₹{yearly(plan).toLocaleString()}/year (save 15%)
                    </div>
                  </div>

                  <div style={{ marginTop: 8, fontSize: 12, color: plan.color, fontWeight: 700 }}>
                    {plan.maxLabel}
                    {disabled && <span style={{ color: '#DC2626' }}> — upgrade needed</span>}
                  </div>
                </div>

                {/* Features */}
                <div style={{ padding: '20px 24px' }}>
                  {plan.features.map(f => (
                    <div key={f.text} style={{ display: 'flex', alignItems: 'center', gap: 10,
                      padding: '5px 0', fontSize: 13 }}>
                      <span style={{ fontSize: 14, color: f.yes ? '#16A34A' : '#CBD5E1', flexShrink: 0 }}>
                        {f.yes ? '✓' : '✗'}
                      </span>
                      <span style={{ color: f.yes ? '#374151' : '#94A3B8' }}>{f.text}</span>
                    </div>
                  ))}
                </div>

                <div style={{ padding: '0 24px 24px' }}>
                  <button
                    disabled={disabled}
                    onClick={() => router.push(`/register?plan=${plan.slug}`)}
                    style={{
                      width: '100%', padding: '13px', background: disabled ? '#F1F5F9' : plan.color,
                      color: disabled ? '#94A3B8' : 'white', border: 'none', borderRadius: 10,
                      fontWeight: 700, fontSize: 14, cursor: disabled ? 'not-allowed' : 'pointer',
                      fontFamily: 'inherit',
                    }}>
                    {disabled ? `Needs < ${plan.maxFlats} flats` : `Start Free Trial →`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* FAQ / trust strip */}
        <div style={{ background: 'white', borderRadius: 16, padding: '32px',
          border: '1px solid #E2E8F0', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
          <div style={{ fontWeight: 800, fontSize: 18, color: '#0F172A', textAlign: 'center', marginBottom: 24 }}>
            Frequently Asked Questions
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
            {[
              { q: 'Is there a setup fee?', a: 'No. Zero setup cost. You only pay the monthly flat charge after your free trial ends.' },
              { q: 'What happens after 30 days?', a: 'Your account stays active. We contact you to activate a plan. Your data is safe for 90 days.' },
              { q: 'How is billing done?', a: 'Currently offline — we send you an invoice and you pay via bank transfer or UPI. Easy and transparent.' },
              { q: 'Can I upgrade later?', a: 'Yes, anytime. Contact us and we upgrade your plan instantly. No data loss, no downtime.' },
              { q: 'Is our society data secure?', a: 'Yes. Each society has a completely isolated data environment. No one else can see your data.' },
              { q: 'Which plan should I choose?', a: 'Up to 50 flats → Starter. 50–200 flats → Standard. 200+ flats or need all features → Premium.' },
            ].map(({ q, a }) => (
              <div key={q} style={{ padding: '16px', background: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0' }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: '#0F172A', marginBottom: 6 }}>❓ {q}</div>
                <div style={{ fontSize: 13, color: '#64748B', lineHeight: 1.5 }}>{a}</div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 28 }}>
            <div style={{ fontSize: 14, color: '#64748B', marginBottom: 16 }}>
              Still have questions? Talk to our team.
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="mailto:support@societyproapp.com" style={{
                padding: '10px 24px', background: '#2563EB', color: 'white',
                borderRadius: 8, fontWeight: 700, fontSize: 13, textDecoration: 'none' }}>
                📧 Email Us
              </a>
              <button onClick={() => router.push('/demo')} style={{
                padding: '10px 24px', background: '#F1F5F9', color: '#374151',
                border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
                🎯 Try the Demo First
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
