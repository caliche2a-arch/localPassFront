import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, QrCode, Headphones, LogIn, LogOut,
  UserCheck, Crown, Store, MapPin, ShieldCheck, ArrowLeft
} from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { SuperAdminDashboard } from './components/SuperAdminDashboard';
import { PublicCheckIn } from './components/PublicCheckIn';
import { NfcQrGenerator } from './components/NfcQrGenerator';
import { VenueSettings } from './components/VenueSettings';
import { SupportSection } from './components/SupportSection';
import { AuthModal } from './components/AuthModal';
import { LocalPassLogo } from './components/LocalPassLogo';
import { API_BASE_URL } from './config';

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('localpass_user') || 'null'));
  const isSuperAdmin = user && (user.email === 'admin@localpass.com' || user.role === 'admin' || user.role === 'superadmin');
  const [activeTab, setActiveTab] = useState(isSuperAdmin ? 'superadmin' : 'dashboard');
  const [token, setToken] = useState(localStorage.getItem('localpass_token') || null);
  const [venues, setVenues] = useState([]);
  const [currentVenue, setCurrentVenue] = useState(null);
  const [creatingNewVenue, setCreatingNewVenue] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Check URL Hash for direct route like /#/checkin/cafe-gourmet-central
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/checkin/')) {
        setActiveTab('checkin');
      }
    };
    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Fetch logged in user venue details
  useEffect(() => {
    if (token) {
      fetch(`${API_BASE_URL}/api/venues`, {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => {
          if (!res.ok) throw new Error('Token inválido o expirado');
          return res.json();
        })
        .then(data => {
          if (Array.isArray(data)) {
            setVenues(data);
            if (data.length > 0) {
              setCurrentVenue(data[0]);
            } else {
              setCurrentVenue(null);
            }
          }
        })
        .catch(err => {
          console.warn('Session expired, clearing credentials:', err);
          handleLogout();
        });
    } else {
      setVenues([]);
      setCurrentVenue(null);
    }
  }, [token]);

  const handleLoginSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    setVenues([]);
    setCurrentVenue(null);
    localStorage.setItem('localpass_token', newToken);
    localStorage.setItem('localpass_user', JSON.stringify(newUser));
    if (newUser && (newUser.email === 'admin@localpass.com' || newUser.role === 'admin' || newUser.role === 'superadmin')) {
      setActiveTab('superadmin');
    } else {
      setActiveTab('dashboard');
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    setVenues([]);
    setCurrentVenue(null);
    localStorage.removeItem('localpass_token');
    localStorage.removeItem('localpass_user');
    window.location.hash = '';
  };

  const getSlugFromHash = () => {
    const hash = window.location.hash;
    if (hash.startsWith('#/checkin/')) {
      return hash.replace('#/checkin/', '');
    }
    return currentVenue ? currentVenue.slug : 'cafe-gourmet-central';
  };

  const navItems = isSuperAdmin
    ? [
        { id: 'superadmin', label: 'Clientes', icon: Crown, isAdmin: true, title: 'Control de clientes y licencias' },
        { id: 'support', label: 'Soporte', icon: Headphones, title: 'Centro de soporte' }
      ]
    : [
        { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard, title: 'Resumen de tu local' },
        { id: 'checkin', label: 'Check-in', icon: UserCheck, hash: `#/checkin/${getSlugFromHash()}`, title: 'Vista de registro NFC / QR' },
        { id: 'nfc-qr', label: 'QR y NFC', icon: QrCode, title: 'Estudio QR y tarjetas NFC' },
        { id: 'settings', label: 'Mi local', icon: Store, title: 'Configuración y mapa GPS' },
        { id: 'support', label: 'Soporte', icon: Headphones, title: 'Ayuda y soporte técnico' }
      ];

  const activeNavMeta = navItems.find(n => n.id === activeTab) || navItems[0];

  const handleNavClick = (item) => {
    setActiveTab(item.id);
    window.location.hash = item.hash || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const userInitial = (user?.name || 'A').trim().charAt(0).toUpperCase();

  const renderPageContent = () => (
    <div key={activeTab} className="view-enter">
      {activeTab === 'superadmin' && isSuperAdmin && (
        <SuperAdminDashboard
          token={token}
          onSelectVenueForNfc={() => setActiveTab('nfc-qr')}
        />
      )}

      {activeTab === 'dashboard' && (
        <Dashboard
          token={token}
          venueId={currentVenue?.id}
          venues={venues}
          onSelectVenue={(v) => setCurrentVenue(v)}
          onNavigateToNfc={() => setActiveTab('nfc-qr')}
          onNavigateToCheckin={() => {
            setActiveTab('checkin');
            window.location.hash = `#/checkin/${getSlugFromHash()}`;
          }}
          onNavigateToSettings={(asNew) => {
            setCreatingNewVenue(!!asNew);
            setActiveTab('settings');
          }}
          onOpenAuth={() => setIsAuthOpen(true)}
        />
      )}

      {activeTab === 'checkin' && (
        <PublicCheckIn venueSlug={getSlugFromHash()} />
      )}

      {activeTab === 'nfc-qr' && (
        <NfcQrGenerator
          venue={currentVenue || { name: 'Café Gourmet Central', slug: 'cafe-gourmet-central', geofence_radius: 75 }}
          venues={venues}
          onSelectVenue={(v) => setCurrentVenue(v)}
          user={user}
          onOpenCheckinView={() => { setActiveTab('checkin'); window.location.hash = `#/checkin/${getSlugFromHash()}`; }}
        />
      )}

      {activeTab === 'settings' && (
        <VenueSettings
          token={token}
          venue={currentVenue}
          venues={venues}
          initialIsCreatingNew={creatingNewVenue}
          onOpenAuth={() => setIsAuthOpen(true)}
          onSelectVenue={(v) => {
            setCreatingNewVenue(false);
            setCurrentVenue(v);
          }}
          onVenueUpdated={(newVenue, isNew) => {
            setCreatingNewVenue(false);
            if (token) {
              fetch(`${API_BASE_URL}/api/venues`, { headers: { Authorization: `Bearer ${token}` } })
                .then(r => r.json())
                .then(data => {
                  setVenues(data);
                  const updated = data.find(v => v.id === newVenue.id) || newVenue;
                  setCurrentVenue(updated);
                });
            } else {
              setCurrentVenue(newVenue);
            }
          }}
        />
      )}

      {activeTab === 'support' && (
        <SupportSection />
      )}
    </div>
  );

  // ── Shared Mobile Bottom Tab Bar ─────────────────────────
  const mobileBottomNav = (
    <nav className="mobile-bottom-nav" aria-label="Navegación móvil">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNavClick(item)}
            className={`mobile-nav-item ${isActive ? (item.isAdmin ? 'active-admin' : 'active') : ''}`}
          >
            <Icon size={19} strokeWidth={isActive ? 2.4 : 1.9} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  // ── DEDICATED FULL-SCREEN CHECK-IN VIEW (No Sidebar / No Clutter) ──
  if (activeTab === 'checkin') {
    return (
      <div className="checkin-fullscreen-shell">
        <div className="checkin-fullscreen-topbar">
          {token ? (
            <button
              type="button"
              onClick={() => {
                setActiveTab(isSuperAdmin ? 'superadmin' : 'dashboard');
                window.location.hash = '';
              }}
              className="btn-hero-ghost"
              style={{ padding: '7px 14px', fontSize: '0.82rem' }}
            >
              <ArrowLeft size={15} /> Volver al panel
            </button>
          ) : (
            <LocalPassLogo
              size={28}
              variant="light"
              onClick={() => {
                setActiveTab('dashboard');
                window.location.hash = '';
              }}
            />
          )}

          {!token && (
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="btn-hero-ghost"
              style={{ padding: '6px 14px', fontSize: '0.8rem' }}
            >
              <LogIn size={14} /> Soy dueño
            </button>
          )}
        </div>

        <main className="checkin-fullscreen-main view-enter">
          <PublicCheckIn venueSlug={getSlugFromHash()} />
        </main>

        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </div>
    );
  }

  // ── LOGGED-IN VIEW: Pro SaaS Obsidian Sidebar + Airy Workspace ──
  if (token) {
    return (
      <div className="saas-layout">

        {/* Fixed Obsidian Sidebar (Desktop) */}
        <aside className="saas-sidebar">
          <div className="sidebar-brand">
            <LocalPassLogo
              size={34}
              variant="light"
              showSubtitle
              subtitle={isSuperAdmin ? 'Consola Administrador' : 'Panel de tu negocio'}
              onClick={() => { setActiveTab(isSuperAdmin ? 'superadmin' : 'dashboard'); window.location.hash = ''; }}
            />
          </div>

          {/* Active Venue Quick Pill (Owners) */}
          {!isSuperAdmin && currentVenue && (
            <div className="sidebar-venue-pill">
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '3px' }}>
                <span className="live-dot" />
                <span style={{ fontSize: '0.67rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#6ee7b7' }}>
                  Geocerca activa · {currentVenue.geofence_radius}m
                </span>
              </div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {currentVenue.name}
              </div>
            </div>
          )}

          <div className="sidebar-section-label">
            {isSuperAdmin ? 'Administración' : 'Menú principal'}
          </div>

          <nav className="sidebar-nav" aria-label="Navegación lateral">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`sidebar-item ${isActive ? (item.isAdmin ? 'active-admin' : 'active') : ''}`}
                >
                  <Icon size={18} strokeWidth={isActive ? 2.3 : 1.9} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Bottom User Profile & Logout */}
          <div className="sidebar-footer">
            <div className="user-chip" style={{ padding: '4px 6px' }}>
              <div className={`user-avatar ${isSuperAdmin ? 'admin' : ''}`}>
                {userInitial}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '0.83rem', fontWeight: 700, color: '#f8fafc', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.name || 'Administrador'}
                </div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {isSuperAdmin ? 'SuperAdmin' : (user?.email || 'Cuenta activa')}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="btn-hero-ghost"
              style={{ width: '100%', padding: '8px 12px', fontSize: '0.82rem', justifyContent: 'center' }}
            >
              <LogOut size={15} /> Cerrar sesión
            </button>
          </div>
        </aside>

        {/* Right Content Area */}
        <div className="saas-content-wrap">

          {/* Compact Desktop Topbar */}
          <header className="saas-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, whiteSpace: 'nowrap' }}>
                {activeNavMeta.title}
              </h2>
              {isSuperAdmin && (
                <span className="badge badge-amber">
                  <Crown size={11} /> SuperAdmin
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
              {!isSuperAdmin && currentVenue && (
                <span className="badge badge-green">
                  <ShieldCheck size={12} /> {currentVenue.name}
                </span>
              )}
              <a
                href="tel:3183763021"
                style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 600 }}
              >
                Soporte: <span style={{ color: 'var(--primary)' }}>318 376 3021</span>
              </a>
            </div>
          </header>

          {/* Compact Mobile Topbar */}
          <header className="mobile-topbar">
            <LocalPassLogo
              size={30}
              onClick={() => { setActiveTab(isSuperAdmin ? 'superadmin' : 'dashboard'); window.location.hash = ''; }}
              badge={isSuperAdmin ? <span className="badge badge-amber" style={{ fontSize: '0.6rem', padding: '2px 6px' }}>Admin</span> : null}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div className={`user-avatar ${isSuperAdmin ? 'admin' : ''}`} style={{ width: 30, height: 30, fontSize: '0.74rem' }} title={user?.name || 'Administrador'}>
                {userInitial}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-secondary"
                style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                aria-label="Cerrar sesión"
              >
                <LogOut size={14} />
              </button>
            </div>
          </header>

          <main className="saas-main">
            {renderPageContent()}
          </main>

        </div>

        {mobileBottomNav}

        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      </div>
    );
  }

  // ── LOGGED-OUT VIEW: Full-Width Landing Shell ────────────
  return (
    <div className="app-shell">

      {/* Desktop Public Header */}
      <header className="app-header">
        <div className="app-header-inner">
          <LocalPassLogo
            size={34}
            onClick={() => { setActiveTab('dashboard'); window.location.hash = ''; }}
          />

          <nav className="desktop-nav" aria-label="Navegación principal">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`nav-pill ${isActive ? 'active' : ''}`}
                >
                  <Icon size={15} strokeWidth={isActive ? 2.3 : 2} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setIsAuthOpen(true)}
            className="btn-primary"
            style={{ width: 'auto', padding: '8px 18px', fontSize: '0.86rem' }}
          >
            <LogIn size={15} />
            <span>Ingresar</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-main">
        {renderPageContent()}
      </main>

      {/* Obsidian Brand Footer */}
      <footer className="app-footer">
        <div className="app-footer-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <LocalPassLogo size={24} variant="light" />
            <span style={{ color: 'rgba(148,163,184,0.5)' }}>·</span>
            <span>Registro inteligente de visitas NFC & QR · © 2026</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={13} color="#6ee7b7" />
            <span>Soporte directo:{' '}
              <a href="tel:3183763021" style={{ color: '#6ee7b7', textDecoration: 'none', fontWeight: 600 }}>
                318 376 3021
              </a>
            </span>
          </div>
        </div>
      </footer>

      {mobileBottomNav}

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

    </div>
  );
}
