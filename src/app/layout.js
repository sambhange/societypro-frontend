'use client';
import '../styles/globals.css';
import { useRef, useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';

// ── PWA: register service worker + install banner ────────────────────────────
function PWAInstaller() {
  const deferredPrompt = useRef(null);
  // state: hidden | android-ready | android-manual | ios
  const [state, setState] = useState('hidden');

  useEffect(() => {
    // Already running as installed PWA — never show banner
    if (window.matchMedia('(display-mode: standalone)').matches) return;
    if (window.navigator.standalone === true) return; // iOS standalone

    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    // Don't nag again for 2 days after dismissal
    const dismissed = localStorage.getItem('pwa_dismissed');
    if (dismissed && Date.now() - Number(dismissed) < 2 * 24 * 60 * 60 * 1000) return;

    const ua = navigator.userAgent;
    const isIOS = /iphone|ipad|ipod/i.test(ua);
    const isAndroid = /android/i.test(ua);

    if (isIOS) {
      // Only Safari on iOS supports Add to Home Screen
      const isSafari = /safari/i.test(ua) && !/chrome|crios|fxios/i.test(ua);
      if (!isSafari) return; // Chrome/Firefox on iOS can't install PWA
      setTimeout(() => setState('ios'), 2000);
      return;
    }

    if (isAndroid) {
      // ── KEY FIX: listen for beforeinstallprompt (native Chrome dialog)
      // but ALWAYS show banner after 1.5s regardless of whether event fires.
      // The event only fires when Chrome's engagement score is met; we show
      // our own banner always and use the native prompt if available.
      const handler = e => {
        e.preventDefault(); // stop Chrome's mini-infobar
        deferredPrompt.current = e;
        // If banner already showing as manual, upgrade it to ready
        setState('android-ready');
      };
      window.addEventListener('beforeinstallprompt', handler);

      // Show banner after short delay — use 'ready' if event already fired, else 'manual'
      const timer = setTimeout(() => {
        setState(deferredPrompt.current ? 'android-ready' : 'android-manual');
      }, 1500);

      return () => {
        window.removeEventListener('beforeinstallprompt', handler);
        clearTimeout(timer);
      };
    }

    // Desktop Chrome/Edge — also supports PWA install
    const isDesktopChrome = /chrome/i.test(ua) && !/mobile|android/i.test(ua);
    if (isDesktopChrome) {
      const handler = e => {
        e.preventDefault();
        deferredPrompt.current = e;
        setState('android-ready'); // reuse same UI
      };
      window.addEventListener('beforeinstallprompt', handler);
      return () => window.removeEventListener('beforeinstallprompt', handler);
    }
  }, []);

  const dismiss = () => {
    localStorage.setItem('pwa_dismissed', Date.now().toString());
    setState('hidden');
  };

  // Tap "Add to Home Screen" button
  const handleInstall = async () => {
    if (deferredPrompt.current) {
      // Native Chrome install dialog
      deferredPrompt.current.prompt();
      const { outcome } = await deferredPrompt.current.userChoice;
      deferredPrompt.current = null;
      if (outcome === 'accepted') {
        setState('hidden');
        return;
      }
      // User cancelled native dialog → fall through to manual
    }
    // No native prompt available → show manual steps
    setState('android-manual');
  };

  if (state === 'hidden') return null;

  // ── Backdrop overlay
  return (
    <>
      {/* Dark overlay behind the sheet */}
      <div onClick={dismiss} style={{
        position: 'fixed', inset: 0, zIndex: 9998,
        background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(2px)',
      }} />

      {/* Bottom sheet — looks like a native Android install dialog */}
      <div style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 9999,
        background: '#1C1C1E',
        borderRadius: '24px 24px 0 0',
        boxShadow: '0 -4px 60px rgba(0,0,0,0.6)',
        fontFamily: 'DM Sans, system-ui, sans-serif',
        overflow: 'hidden',
        animation: 'slideUp 0.3s ease-out',
      }}>
        {/* Pull handle */}
        <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 4px' }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, background: '#3A3A3C' }} />
        </div>

        {/* App info row — mirrors Play Store install sheet */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px 16px' }}>
          {/* App icon */}
          <div style={{
            width: 72, height: 72, borderRadius: 18, flexShrink: 0,
            background: 'linear-gradient(135deg,#2563EB,#1D4ED8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36, boxShadow: '0 4px 16px rgba(37,99,235,0.45)',
          }}>🏢</div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 20, color: '#FFFFFF', lineHeight: 1.2 }}>
              SocietyPro
            </div>
            <div style={{ fontSize: 13, color: '#8E8E93', marginTop: 3 }}>
              societyproapp.com
            </div>
            {/* Star rating row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
              <div style={{ display: 'flex', gap: 1 }}>
                {[1,2,3,4,5].map(i => (
                  <span key={i} style={{ fontSize: 12, color: '#F59E0B' }}>★</span>
                ))}
              </div>
              <span style={{ fontSize: 11, color: '#8E8E93' }}>Free · No ads</span>
            </div>
          </div>
        </div>

        {/* Feature chips */}
        <div style={{ display: 'flex', gap: 8, padding: '0 20px 16px', overflowX: 'auto', scrollbarWidth: 'none' }}>
          {['📶 Works offline','🔒 Secure','⚡ Fast','📲 No App Store'].map(f => (
            <div key={f} style={{
              flexShrink: 0, padding: '5px 12px',
              background: '#2C2C2E', borderRadius: 20,
              fontSize: 11, color: '#EBEBF5', fontWeight: 600, whiteSpace: 'nowrap',
            }}>{f}</div>
          ))}
        </div>

        <div style={{ height: 1, background: '#2C2C2E', margin: '0 20px' }} />

        {/* Action area */}
        <div style={{ padding: '16px 20px 32px' }}>

          {/* Android — one-tap native install */}
          {state === 'android-ready' && (
            <button onClick={handleInstall} style={{
              width: '100%', padding: '16px',
              background: 'linear-gradient(135deg,#2563EB,#1D4ED8)',
              color: 'white', border: 'none', borderRadius: 14,
              fontWeight: 800, fontSize: 16, cursor: 'pointer',
              fontFamily: 'inherit', letterSpacing: '0.01em',
              boxShadow: '0 4px 20px rgba(37,99,235,0.5)',
            }}>
              Install
            </button>
          )}

          {/* Android — manual steps (Chrome menu) */}
          {state === 'android-manual' && (
            <>
              <div style={{ fontSize: 13, color: '#8E8E93', marginBottom: 14, textAlign: 'center' }}>
                Tap Chrome's menu to install
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                {[
                  { num: '1', label: 'Tap  ⋮  (3-dot menu, top-right of Chrome)' },
                  { num: '2', label: 'Tap "Add to Home screen"' },
                  { num: '3', label: 'Tap "Add" to confirm — it\'s on your home screen!' },
                ].map(s => (
                  <div key={s.num} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: '50%',
                      background: '#2563EB', color: 'white',
                      fontWeight: 800, fontSize: 14,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>{s.num}</div>
                    <div style={{ fontSize: 13, color: '#EBEBF5', lineHeight: 1.4 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* iOS — Safari share sheet steps */}
          {state === 'ios' && (
            <>
              <div style={{ fontSize: 13, color: '#8E8E93', marginBottom: 14, textAlign: 'center' }}>
                Add to your iPhone home screen via Safari
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                {[
                  { num: '1', label: 'Tap the Share button ⎙ at the bottom of Safari' },
                  { num: '2', label: 'Scroll and tap "Add to Home Screen"' },
                  { num: '3', label: 'Tap "Add" — the app appears on your home screen' },
                ].map(s => (
                  <div key={s.num} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: '50%',
                      background: '#2563EB', color: 'white',
                      fontWeight: 800, fontSize: 14,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>{s.num}</div>
                    <div style={{ fontSize: 13, color: '#EBEBF5', lineHeight: 1.4 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Not now button — always visible */}
          <button onClick={dismiss} style={{
            width: '100%', padding: '14px',
            background: '#2C2C2E', color: '#EBEBF5',
            border: 'none', borderRadius: 14,
            fontWeight: 600, fontSize: 15, cursor: 'pointer',
            fontFamily: 'inherit', marginTop: state === 'android-ready' ? 10 : 0,
          }}>
            Not Now
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
      `}</style>
    </>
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
