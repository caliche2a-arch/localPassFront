import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard, QrCode, Headphones, LogIn, LogOut,
  UserCheck, Crown, Store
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
        { id: 'superadmin', label: 'Clientes', icon: Crown, isAdmin: true },
        { id: 'support', label: 'Soporte', icon: Headphones }
      ]
    : [
        { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
        { id: 'checkin', label: 'Check-in', icon: UserCheck, hash: `#/checkin/${getSlugFromHash()}` },
        { id: 'nfc-qr', label: 'QR y NFC', icon: QrCode },
        { id: 'settings', label: 'Mi local', icon: Store },
        { id: 'support', label: 'Soporte', icon: Headphones }
      ];

  const handleNavClick = (item) => {
    setActiveTab(item.id);
    window.location.hash = item.hash || '';
  };

  const userInitial = (user?.name || 'A').trim().charAt(0).toUpperCase();

  return (
    <div className="app-shell">

      {/* Clean Sticky Header */}
      <header className="app-header">
        <div className="app-header-inner">

          {/* New Brand Logo */}
          <LocalPassLogo
            size={36}
            onClick={() => { setActiveTab(isSuperAdmin ? 'superadmin' : 'dashboard'); window.location.hash = ''; }}
            badge={
              isSuperAdmin ? (
                <span className="badge badge-amber" style={{ fontSize: '0.64rem', padding: '2px 7px' }}>
                  Admin
                </span>
              ) : null
            }
          />

          {/* Centered Segmented Desktop Navigation */}
          <nav className="desktop-nav" aria-label="Navegación principal">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`nav-pill ${isActive ? (item.isAdmin ? 'active-admin' : 'active') : ''}`}
                >
                  <Icon size={15} strokeWidth={isActive ? 2.3 : 2} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* User / Auth Actions */}
          <div className="header-user-section">
            {token ? (
              <>
                <div className="user-chip" title={user?.name || 'Administrador'}>
                  <div className={`user-avatar ${isSuperAdmin ? 'admin' : ''}`}>
                    {userInitial}
                  </div>
                  <span className="user-name-text">{user?.name || 'Administrador'}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-secondary"
                  style={{ padding: '7px 12px', fontSize: '0.82rem' }}
                  aria-label="Cerrar sesión"
                >
                  <LogOut size={15} />
                  <span className="hide-on-xs">Salir</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsAuthOpen(true)}
                className="btn-primary"
                style={{ width: 'auto', padding: '8px 18px', fontSize: '0.86rem' }}
              >
                <LogIn size={15} />
                <span>Ingresar</span>
              </button>
            )}
          </div>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="app-main">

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

      </main>

      {/* Clean Desktop Footer */}
      <footer className="app-footer">
        <div className="app-footer-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <LocalPassLogo size={24} />
            <span style={{ color: 'var(--text-subtle)' }}>·</span>
            <span>Registro inteligente de visitas para tu local · © 2026</span>
          </div>
          <div>
            Soporte directo:{' '}
            <a href="tel:3183763021" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>
              318 376 3021
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Native-Style Bottom Navigation Bar */}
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
              <Icon size={20} strokeWidth={isActive ? 2.3 : 1.9} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Login Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

    </div>
  );
}
