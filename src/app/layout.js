'use client';
import '../styles/globals.css';
import { useRef, useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';

// ── PWA: register service worker + install banner ────────────────────────────
function PWAInstaller() {
  const deferredPrompt = useRef(null);
  const [state, setState] = useState('hidden'); // hidden | android | ios | manual
  const [iosSteps, setIosSteps] = useState(false);

  useEffect(() => {
    // Already installed as standalone — hide everything
    if (window.matchMedia('(display-mode: standalone)').matches) return;

    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    // Don't show if user dismissed in last 3 days
    const dismissed = localStorage.getItem('pwa_dismissed');
    if (dismissed && Date.now() - Number(dismissed) < 3 * 24 * 60 * 60 * 1000) return;

    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const isAndroid = /android/i.test(navigator.userAgent);

    if (isIOS) {
      // iOS Safari — show manual instructions
      setTimeout(() => setState('ios'), 2000);
      return;
    }

    if (isAndroid) {
      // Android — wait for Chrome's prompt OR show manual after 4s
      const handler = e => {
        e.preventDefault();
        deferredPrompt.current = e;
        setState('android');
      };
      window.addEventListener('beforeinstallprompt', handler);

      // Fallback: Chrome may not fire the event if criteria not met
      // Show manual install guide after 4s anyway
      const timer = setTimeout(() => {
        if (deferredPrompt.current === null) setState('manual');
      }, 4000);

      return () => {
        window.removeEventListener('beforeinstallprompt', handler);
        clearTimeout(timer);
      };
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem('pwa_dismissed', Date.now().toString());
    setState('hidden');
  };

  const installAndroid = async () => {
    if (deferredPrompt.current) {
      deferredPrompt.current.prompt();
      await deferredPrompt.current.userChoice;
      deferredPrompt.current = null;
    }
    setState('hidden');
  };

  if (state === 'hidden') return null;

  return (
    <div style={{
      position: 'fixed', bottom: 16, left: 12, right: 12, zIndex: 9999,
      background: '#0F172A', borderRadius: 18,
      boxShadow: '0 8px 40px rgba(0,0,0,0.5)', border: '1px solid #1E293B',
      fontFamily: 'DM Sans, system-ui, sans-serif', overflow: 'hidden',
    }}>
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px 10px' }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: '#2563EB',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20, flexShrink: 0 }}>🏢</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 14, color: 'white' }}>Install SocietyPro App</div>
          <div style={{ fontSize: 11, color: '#64748B' }}>Works offline · No App Store needed</div>
        </div>
        <button onClick={dismiss} style={{
          background: 'none', border: 'none', color: '#475569',
          fontSize: 22, cursor: 'pointer', lineHeight: 1, padding: 4,
        }}>×</button>
      </div>

      {/* Android: direct install button */}
      {state === 'android' && (
        <div style={{ padding: '0 16px 16px' }}>
          <button onClick={installAndroid} style={{
            width: '100%', padding: '12px', background: '#2563EB', color: 'white',
            border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 14,
            cursor: 'pointer', fontFamily: 'inherit',
          }}>📲 Add to Home Screen</button>
        </div>
      )}

      {/* Android manual fallback */}
      {state === 'manual' && (
        <div style={{ padding: '0 16px 16px' }}>
          <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 10 }}>
            In Chrome, tap the <b style={{color:'white'}}>⋮ menu</b> (top right) then:
          </div>
          {['Tap "Add to Home screen"', 'Tap "Add" to confirm', 'Open from your home screen!'].map((s, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6 }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#1E3A8A',
                color: '#93C5FD', fontSize: 11, fontWeight: 800,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {i + 1}
              </div>
              <div style={{ fontSize: 12, color: '#CBD5E1' }}>{s}</div>
            </div>
          ))}
        </div>
      )}

      {/* iOS Safari instructions */}
      {state === 'ios' && (
        <div style={{ padding: '0 16px 16px' }}>
          <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 10 }}>
            In Safari, follow these steps:
          </div>
          {[
            '1. Tap the Share button 􀈂 at the bottom of Safari',
            '2. Scroll down and tap "Add to Home Screen"',
            '3. Tap "Add" in the top right',
          ].map((s, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 8 }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#1E3A8A',
                color: '#93C5FD', fontSize: 11, fontWeight: 800,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                {i + 1}
              </div>
              <div style={{ fontSize: 12, color: '#CBD5E1', lineHeight: 1.5 }}>{s}</div>
            </div>
          ))}
          <div style={{ marginTop: 10, padding: '8px 12px', background: '#1E293B',
            borderRadius: 8, fontSize: 11, color: '#64748B' }}>
            💡 Must use <b style={{color:'#94A3B8'}}>Safari</b> on iPhone/iPad — Chrome on iOS doesn't support installation
          </div>
        </div>
      )}
    </div>
  );
}
import {
  LayoutDashboard, Users, Wrench, Megaphone,
  CalendarCheck, Image, CreditCard, Ticket,
  ParkingSquare, ShieldCheck, UserCog, BarChart3,
  MessagesSquare, FolderOpen, Building2, ConciergeBell,
  BellRing, LogOut, Settings, IndianRupee
} from 'lucide-react';

const NAV = [
  { href:'/accounting',    label:'Accounting',        icon:IndianRupee,    group:'main'        },
  { href:'/dashboard',     label:'Dashboard',          icon:LayoutDashboard,group:'main'        },
  { href:'/tenants',       label:'Tenants',            icon:Users,          group:'main'        },
  { href:'/maintenance',   label:'Maintenance',        icon:Wrench,         group:'main'        },
  { href:'/payments',      label:'Payments',           icon:CreditCard,     group:'main'        },
  { href:'/announcements', label:'Announcements',      icon:Megaphone,      group:'main'        },
  { href:'/meetings',      label:'Meetings',           icon:CalendarCheck,  group:'main'        },
  { href:'/gallery',       label:'Gallery',            icon:Image,          group:'main'        },
  { href:'/complaints',    label:'Complaint Box',      icon:Ticket,         group:'main'        },
  { href:'/parking',       label:'Parking',            icon:ParkingSquare,  group:'main'        },
  { href:'/visitors',      label:'Visitor Log',        icon:ShieldCheck,    group:'main'        },
  { href:'/committee',     label:'Committee',          icon:UserCog,        group:'main'        },
  { href:'/polls',         label:'Polls & Voting',     icon:BarChart3,      group:'main'        },
  { href:'/forum',         label:'Discussion Forum',   icon:MessagesSquare, group:'main'        },
  { href:'/files',         label:'File Repository',    icon:FolderOpen,     group:'main'        },
  { href:'/facilities',    label:'Facility Booking',   icon:Building2,      group:'main'        },
  { href:'/notifications', label:'SMS Alerts',         icon:BellRing,       group:'main'        },
  { href:'/properties',    label:'Properties',         icon:Building2,      group:'marketplace' },
  { href:'/services',      label:'Home Services',      icon:ConciergeBell,  group:'marketplace' },
];

const PAGE_INFO = {
  '/accounting':    { title:'Accounting',          sub:'Income, expenses, GST invoices and balance sheet'  },
  '/dashboard':     { title:'Dashboard',            sub:'Overview of your society'                          },
  '/tenants':       { title:'Tenant Management',    sub:'Manage all residents and flat owners'              },
  '/maintenance':   { title:'Maintenance',          sub:'Track and manage maintenance billing'              },
  '/payments':      { title:'Payments',             sub:'Payment records and Razorpay integration'          },
  '/announcements': { title:'Announcements',        sub:'Post notices and alerts to residents'              },
  '/meetings':      { title:'Meetings',             sub:'Schedule and manage society meetings'              },
  '/gallery':       { title:'Photo Gallery',        sub:'Society events and photo albums'                   },
  '/complaints':    { title:'Complaint Box',        sub:'Resident complaints and ticket tracking'           },
  '/parking':       { title:'Parking Manager',      sub:'Slot allocation and vehicle registration'          },
  '/visitors':      { title:'Visitor Management',   sub:'Gate entry log and visitor tracking'               },
  '/committee':     { title:'Committee Members',    sub:'Society committee roles and contacts'              },
  '/polls':         { title:'Polls & Voting',       sub:'Create polls and collect resident votes'           },
  '/forum':         { title:'Discussion Forum',     sub:'Community discussions and suggestions'             },
  '/files':         { title:'File Repository',      sub:'Society documents, forms and circulars'            },
  '/facilities':    { title:'Facility Booking',     sub:'Book community hall, gym, pool and more'           },
  '/notifications': { title:'SMS Alerts',           sub:'Send SMS and WhatsApp alerts to residents'         },
  '/properties':    { title:'Properties',           sub:'Buy and rent listings in your society'             },
  '/services':      { title:'Home Services',        sub:'Book home services for residents'                  },
  '/settings':      { title:'Settings',             sub:'Society profile, account and billing'              },
};

// ── Pages that show NO sidebar (full-page layouts) ───────────────────────────
const NO_LAYOUT_PAGES = [
  '/',
  '/login',
  '/register',
  '/pricing',
  '/superadmin',
  '/onboarding',
  '/resident-login',
  '/resident',
];

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const router   = useRouter();
  const [currentUser,    setCurrentUser]    = useState(null);
  const [currentSociety, setCurrentSociety] = useState(null);

  useEffect(() => {
    try {
      const u = localStorage.getItem('user');
      const s = localStorage.getItem('society');
      if (u) setCurrentUser(JSON.parse(u));
      if (s) setCurrentSociety(JSON.parse(s));
    } catch(_) {}
  }, [pathname]);

  // Check if current page should have NO sidebar
  const noLayout = NO_LAYOUT_PAGES.some(p =>
    pathname === p || pathname.startsWith(p + '/')
  );

  if (noLayout) {
    return (
      <html lang="en">
        <head>
          <meta charSet="utf-8"/>
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"/>
          <meta name="theme-color" content="#2563EB"/>
          <meta name="mobile-web-app-capable" content="yes"/>
          <meta name="apple-mobile-web-app-capable" content="yes"/>
          <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"/>
          <meta name="apple-mobile-web-app-title" content="SocietyPro"/>
          <meta name="application-name" content="SocietyPro"/>
          <meta name="description" content="Smart Society Management — Dues, Complaints, Visitors & More"/>
          <link rel="manifest" href="/manifest.json"/>
          <link rel="icon" href="/icons/icon-192x192.png"/>
          <link rel="apple-touch-icon" href="/icons/icon-192x192.png"/>
          <link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152x152.png"/>
          <link rel="apple-touch-icon" sizes="144x144" href="/icons/icon-144x144.png"/>
          <link rel="apple-touch-icon" sizes="128x128" href="/icons/icon-128x128.png"/>
          <link rel="apple-touch-icon" sizes="96x96"   href="/icons/icon-96x96.png"/>
          <link rel="preconnect" href="https://fonts.googleapis.com"/>
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
          <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
        </head>
        <body>
          {children}
          <PWAInstaller/>
        </body>
      </html>
    );
  }

  const pageInfo = PAGE_INFO[pathname] || { title:'SocietyPro', sub:'' };

  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('society');
    localStorage.removeItem('user');
    localStorage.removeItem('userType');
    sessionStorage.clear();
    // Clear auth cookies so Next.js middleware lets them reach login page
    const expiry = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    document.cookie = `token=; ${expiry}`;
    document.cookie = `userType=; ${expiry}`;
    document.cookie = `residentToken=; ${expiry}`;
    router.push('/');
  };

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"/>
        <meta name="theme-color" content="#2563EB"/>
        <meta name="mobile-web-app-capable" content="yes"/>
        <meta name="apple-mobile-web-app-capable" content="yes"/>
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"/>
        <meta name="apple-mobile-web-app-title" content="SocietyPro"/>
        <meta name="description" content="Smart Society Management — Dues, Complaints, Visitors & More"/>
        <link rel="manifest" href="/manifest.json"/>
        <link rel="icon" href="/icons/icon-192x192.png"/>
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png"/>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
      </head>
      <body>
        <div className="layout">

          {/* ── Sidebar ── */}
          <aside className="sidebar">
            {/* Logo */}
            <div className="logo">
              <div className="logo-name">🏢 {currentSociety?.name || 'SocietyPro'}</div>
              <div className="logo-sub">{currentSociety?.city ? `${currentSociety.city} · ` : ''}Society Management</div>
            </div>

            {/* Navigation */}
            <nav className="nav-group">
              <div className="nav-label">Main Menu</div>
              {NAV.filter(n => n.group === 'main').map(item => {
                const Icon   = item.icon;
                const active = pathname === item.href;
                return (
                  <Link key={item.href} href={item.href}>
                    <div className={`nav-item ${active ? 'active' : ''}`}>
                      <Icon size={16}/>
                      {item.label}
                    </div>
                  </Link>
                );
              })}

              <div className="nav-label" style={{ marginTop:12 }}>Marketplace</div>
              {NAV.filter(n => n.group === 'marketplace').map(item => {
                const Icon   = item.icon;
                const active = pathname === item.href;
                return (
                  <Link key={item.href} href={item.href}>
                    <div className={`nav-item ${active ? 'active' : ''}`}>
                      <Icon size={16}/>
                      {item.label}
                    </div>
                  </Link>
                );
              })}

              <div className="nav-label" style={{ marginTop:12 }}>Account</div>
              <Link href="/settings">
                <div className={`nav-item ${pathname === '/settings' ? 'active' : ''}`}>
                  <Settings size={16}/>
                  Settings
                </div>
              </Link>
            </nav>

            {/* Footer with logout */}
            <div className="sidebar-footer">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div className="sidebar-user">{currentUser?.name || 'Admin'}</div>
                  <div className="sidebar-role">{currentUser?.role === 'secretary' ? 'Society Secretary' : currentUser?.role || 'Admin'}</div>
                </div>
                <button onClick={handleLogout} title="Logout"
                  style={{ background:'rgba(220,38,38,0.08)', border:'1px solid rgba(220,38,38,0.15)',
                    borderRadius:8, cursor:'pointer', color:'#DC2626', padding:'7px 10px',
                    display:'flex', alignItems:'center', gap:5, fontSize:12, fontWeight:700,
                    flexShrink:0, transition:'all 0.15s', fontFamily:'inherit' }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(220,38,38,0.15)'}
                  onMouseLeave={e => e.currentTarget.style.background='rgba(220,38,38,0.08)'}>
                  <LogOut size={14}/> Logout
                </button>
              </div>
            </div>
          </aside>

          {/* ── Main content ── */}
          <main className="main-content">
            {/* Topbar */}
            <div className="topbar">
              <div>
                <div className="page-title">{pageInfo.title}</div>
                {pageInfo.sub && <div className="page-sub">{pageInfo.sub}</div>}
              </div>
              <div className="topbar-actions">
                <div className="avatar" title="Settings" onClick={() => router.push('/settings')}>
                  AD
                </div>
              </div>
            </div>
            {children}
          </main>

        </div>
        <PWAInstaller/>
      </body>
    </html>
  );
}
