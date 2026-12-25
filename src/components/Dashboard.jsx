import React, { useState, useEffect, useMemo } from 'react';
import {
  Users, Calendar, TrendingUp, Award, Search, RefreshCw,
  ShieldCheck, MapPin, LogIn, X, PlusCircle, QrCode, Store,
  Phone, Mail, Clock, Smartphone, ArrowRight, CheckCircle2,
  Copy, Check, BarChart3, Sparkles, Crown, ArrowUpDown, Zap, MessageCircle
} from 'lucide-react';
import { API_BASE_URL } from '../config';
import { LocalPassMark, LocalPassLogo } from './LocalPassLogo';

// WhatsApp SVG Icon
const WhatsAppIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.555 4.116 1.527 5.845L.057 23.885a.5.5 0 0 0 .62.598l6.219-1.601A11.933 11.933 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.693-.504-5.234-1.384l-.374-.217-3.892 1.002 1.03-3.756-.24-.386A9.944 9.944 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
  </svg>
);

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join('') || '?';
}

const AVATAR_TONES = [
  { bg: '#eff6ff', fg: '#1d4ed8' },
  { bg: '#ecfdf5', fg: '#047857' },
  { bg: '#f5f3ff', fg: '#6d28d9' },
  { bg: '#fffbeb', fg: '#b45309' },
  { bg: '#f0f9ff', fg: '#0369a1' }
];

function getAvatarTone(seed = '') {
  let sum = 0;
  for (let i = 0; i < seed.length; i++) sum += seed.charCodeAt(i);
  return AVATAR_TONES[sum % AVATAR_TONES.length];
}

function formatRelativeTime(dateString) {
  const date = new Date(dateString);
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60 && diffSec >= 0) return 'Hace un momento';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60 && diffMin > 0) return `Hace ${diffMin} min`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24 && diffHr > 0) return `Hace ${diffHr} h`;
  return date.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) + ' · ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// WhatsApp Quick-Send Modal
function WhatsAppModal({ customer, venueName, onClose }) {
  const phone = customer.phone.replace(/[^0-9]/g, '');
  const [message, setMessage] = useState(
    `Hola ${customer.name}, te saludamos desde ${venueName} 👋\n\n¡Gracias por visitarnos! Esperamos verte pronto.`
  );

  const handleSend = () => {
    const url = `https://wa.me/57${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="surface-card"
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 460,
          padding: '1.5rem',
          borderRadius: '22px',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <div style={{
              width: 42, height: 42, borderRadius: '12px',
              background: '#dcfce7', color: '#16a34a',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <WhatsAppIcon size={22} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h3 style={{ fontWeight: 700, fontSize: '1.02rem', margin: 0 }}>Mensaje por WhatsApp</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {customer.name} · {customer.phone}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'var(--bg-subtle)', border: 'none', borderRadius: '9px',
              cursor: 'pointer', color: 'var(--text-muted)', padding: '6px',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </div>

        <label className="input-label">Mensaje</label>
        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          rows={4}
          className="input-field"
          style={{ resize: 'vertical', fontSize: '0.9rem', lineHeight: '1.5' }}
        />

        <div style={{ marginTop: '0.9rem', marginBottom: '1.25rem' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
            Plantillas rápidas
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {[
              { label: 'Promoción', text: `Hola ${customer.name}! Tenemos una oferta especial para ti en ${venueName}. ¡No te la pierdas! 🎉` },
              { label: 'Reseña', text: `Hola ${customer.name}, gracias por visitarnos en ${venueName}. ¿Nos dejarías una reseña? Tu opinión nos ayuda mucho 🙏` },
              { label: 'Reserva', text: `Hola ${customer.name}! Te invitamos a reservar tu mesa en ${venueName}. ¿Cuándo te gustaría venir? 📅` },
            ].map(tpl => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => setMessage(tpl.text)}
                className="btn-secondary"
                style={{ padding: '5px 11px', fontSize: '0.76rem', borderRadius: '999px' }}
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="button" onClick={onClose} className="btn-secondary" style={{ flex: 1 }}>
            Cancelar
          </button>
          <button type="button" onClick={handleSend} className="btn-primary btn-whatsapp" style={{ flex: 2, width: 'auto' }}>
            <WhatsAppIcon size={17} /> Abrir WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Public Product Landing (Logged Out) ──────────────────────
function LandingPage({ onOpenAuth, onNavigateToCheckin }) {
  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* Hero with Interactive Phone Mockup */}
      <section className="landing-hero">
        <div>
          <span className="badge badge-dark" style={{ marginBottom: '1.1rem', padding: '5px 12px' }}>
            <span className="live-dot" /> NFC + QR + Geolocalización
          </span>
          <h1>
            Convierte cada visita en un{' '}
            <span style={{ color: '#6ee7b7' }}>cliente frecuente</span>
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '1.02rem', lineHeight: 1.6, marginTop: '1rem', maxWidth: '500px' }}>
            Tus clientes acercan su celular a la mesa, validan su visita al instante sin descargar apps y tú los fidelizas por WhatsApp.
          </p>

          <div className="landing-hero-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '1.75rem' }}>
            <button
              type="button"
              onClick={onOpenAuth}
              className="btn-primary btn-emerald"
              style={{ width: 'auto', padding: '13px 26px', fontSize: '0.95rem' }}
            >
              Empezar ahora <ArrowRight size={17} />
            </button>
            <button
              type="button"
              onClick={onNavigateToCheckin}
              className="btn-hero-ghost"
              style={{ padding: '12px 20px', fontSize: '0.92rem' }}
            >
              <Smartphone size={16} /> Ver demo cliente
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', marginTop: '1.75rem', fontSize: '0.8rem', color: '#94a3b8' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={15} color="#34d399" /> Sin apps externas
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={15} color="#34d399" /> Geocerca anti-fraude
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={15} color="#34d399" /> Activo en 5 minutos
            </span>
          </div>
        </div>

        {/* Realistic Live Mobile Pass Mockup */}
        <div className="landing-phone-wrap">
          <div className="phone-mockup">
            <div className="phone-screen">
              <div className="phone-notch" />
              <div style={{
                background: 'linear-gradient(135deg, #0b1221 0%, #064e3b 100%)',
                padding: '16px 14px',
                margin: '10px 10px 0',
                borderRadius: '16px',
                color: '#fff'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <LocalPassLogo size={20} variant="light" />
                  <span style={{ fontSize: '0.62rem', background: 'rgba(110,231,183,0.2)', color: '#6ee7b7', padding: '2px 7px', borderRadius: '999px', fontWeight: 700 }}>
                    NFC
                  </span>
                </div>
                <div style={{ fontSize: '0.96rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
                  Café Central
                </div>
                <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.75)', marginTop: '2px' }}>
                  Cra. 43A #10-15 · Medellín
                </div>
              </div>

              <div style={{ padding: '18px 14px 20px', textAlign: 'center' }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%',
                  background: '#ecfdf5', border: '2px solid #a7f3d0',
                  color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 10px'
                }}>
                  <CheckCircle2 size={26} />
                </div>
                <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0b1221', fontFamily: 'var(--font-heading)' }}>
                  ¡Visita confirmada!
                </div>
                <div style={{ fontSize: '0.73rem', color: '#64748b', marginTop: '2px', marginBottom: '14px' }}>
                  ¡Qué bueno verte de nuevo, Laura!
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', textAlign: 'left' }}>
                  <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '11px', padding: '8px 10px' }}>
                    <div style={{ fontSize: '0.62rem', fontWeight: 700, color: '#059669' }}>VISITAS</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0b1221' }}>5</div>
                  </div>
                  <div style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '11px', padding: '8px 10px' }}>
                    <div style={{ fontSize: '0.62rem', fontWeight: 700, color: '#059669' }}>GPS</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0b1221' }}>8m</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Flow */}
      <section>
        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '6px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>Cómo funciona en 3 pasos</h2>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Simple para ti y para tus clientes</span>
        </div>

        <div className="landing-steps-grid">
          {[
            { step: '01', title: 'Coloca tu QR o NFC', desc: 'Imprime la tarjeta QR desde tu panel o pide stickers NFC listos para pegar en cada mesa.', color: 'var(--primary)', bg: 'var(--primary-soft)' },
            { step: '02', title: 'Validación GPS real', desc: 'Cuando el cliente escanea, la geocerca confirma que está físicamente dentro de tu local.', color: 'var(--emerald)', bg: 'var(--emerald-soft)' },
            { step: '03', title: 'Fideliza por WhatsApp', desc: 'Ve sus visitas acumuladas y envíale promociones o reseñas en un solo toque.', color: 'var(--violet)', bg: 'var(--violet-soft)' }
          ].map((item) => (
            <div key={item.step} className="surface-card surface-card-interactive" style={{ padding: '1.4rem' }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 36, height: 36, borderRadius: '10px',
                background: item.bg, color: item.color,
                fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: '0.86rem',
                marginBottom: '0.9rem'
              }}>
                {item.step}
              </span>
              <h3 style={{ fontSize: '1.02rem', fontWeight: 700, marginBottom: '0.35rem' }}>{item.title}</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.55, margin: 0 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="landing-features-grid">
        {[
          { icon: ShieldCheck, color: 'var(--emerald)', bg: 'var(--emerald-soft)', title: 'Anti-fraude GPS', desc: 'Radio configurable de 15m a 300m.' },
          { icon: Zap, color: 'var(--primary)', bg: 'var(--primary-soft)', title: 'Registro en 1 toque', desc: 'Reconoce al cliente en su 2.ª visita.' },
          { icon: BarChart3, color: 'var(--sky)', bg: 'var(--sky-soft)', title: 'Métricas al instante', desc: 'Visitas hoy, recurrentes y horas pico.' },
          { icon: MessageCircle, color: '#16a34a', bg: '#f0fdf4', title: 'WhatsApp directo', desc: 'Plantillas listas para promos y reseñas.' }
        ].map((feat) => {
          const Icon = feat.icon;
          return (
            <div key={feat.title} className="surface-card" style={{ padding: '1.15rem 1.2rem', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{
                width: 38, height: 38, borderRadius: '11px', background: feat.bg, color: feat.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                <Icon size={19} />
              </div>
              <div>
                <h4 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '2px' }}>{feat.title}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>{feat.desc}</p>
              </div>
            </div>
          );
        })}
      </section>

    </div>
  );
}

export function Dashboard({ token, venueId, venues = [], onSelectVenue, onNavigateToNfc, onNavigateToCheckin, onNavigateToSettings, onOpenAuth }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [customerFilter, setCustomerFilter] = useState('all'); // 'all' | 'repeat' | 'new'
  const [sortBy, setSortBy] = useState('visits'); // 'visits' | 'name'
  const [whatsappTarget, setWhatsappTarget] = useState(null);
  const [copiedPhone, setCopiedPhone] = useState(null);

  useEffect(() => {
    setData(null);
    setError(null);
    if (token) {
      fetchStats();
    }
  }, [token, venueId, venues.length]);

  const fetchStats = async () => {
    if (!token) return;
    try {
      setLoading(true);
      setError(null);
      const url = venueId ? `${API_BASE_URL}/api/dashboard/stats?venue_id=${venueId}` : `${API_BASE_URL}/api/dashboard/stats`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Error al cargar datos del dashboard');
      const statsData = await res.json();
      setData(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPhone = (phone) => {
    navigator.clipboard.writeText(phone);
    setCopiedPhone(phone);
    setTimeout(() => setCopiedPhone(null), 1800);
  };

  // Client-side derived analytics (zero backend changes!)
  const hourlyActivity = useMemo(() => {
    const visits = data?.recent_visits || [];
    if (visits.length === 0) return [];
    const buckets = Array.from({ length: 8 }, (_, idx) => {
      const startHour = idx * 3;
      return {
        label: `${String(startHour).padStart(2, '0')}h`,
        startHour,
        endHour: startHour + 3,
        count: 0
      };
    });
    visits.forEach(v => {
      const hour = new Date(v.created_at).getHours();
      const idx = Math.min(7, Math.floor(hour / 3));
      buckets[idx].count += 1;
    });
    const max = Math.max(...buckets.map(b => b.count), 1);
    return buckets.map(b => ({ ...b, pct: Math.round((b.count / max) * 100), isPeak: b.count === max && max > 0 }));
  }, [data?.recent_visits]);

  // Logged Out → Show Real Product Landing
  if (!token) {
    return <LandingPage onOpenAuth={onOpenAuth} onNavigateToCheckin={onNavigateToCheckin} />;
  }

  if (loading) {
    return (
      <div style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <RefreshCw size={28} className="spin" color="var(--primary)" style={{ margin: '0 auto 0.85rem', display: 'block' }} />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', fontWeight: 500 }}>
          Cargando métricas de tu local...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="surface-card" style={{ padding: '2rem', textAlign: 'center', margin: '2rem auto', maxWidth: 480 }}>
        <p style={{ color: 'var(--red)', fontWeight: 600, marginBottom: '1rem' }}>
          {error || 'No se pudieron obtener datos'}
        </p>
        <button type="button" onClick={fetchStats} className="btn-secondary">
          <RefreshCw size={15} /> Reintentar
        </button>
      </div>
    );
  }

  if (!data.has_venue) {
    return (
      <div className="surface-card" style={{ padding: '3rem 2rem', textAlign: 'center', maxWidth: 540, margin: '2rem auto', borderRadius: '22px' }}>
        <div style={{
          width: 60, height: 60, borderRadius: '18px', background: 'var(--primary-soft)',
          color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1rem'
        }}>
          <Store size={30} />
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          ¡Bienvenido! Crea tu primer local
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: '0 auto 1.5rem', maxWidth: 400 }}>
          Ubica tu negocio en el mapa para activar tu código QR, tus etiquetas NFC y empezar a registrar visitas.
        </p>
        {onNavigateToSettings && (
          <button type="button" onClick={() => onNavigateToSettings(true)} className="btn-primary" style={{ width: 'auto', padding: '12px 26px' }}>
            <PlusCircle size={17} /> Registrar mi primer local
          </button>
        )}
      </div>
    );
  }

  const { venue, stats, customers, recent_visits } = data;

  const repeatCount = customers.filter(c => c.visits_count >= 2).length;
  const newCount = customers.filter(c => c.visits_count < 2).length;
  const topVisitor = customers.length > 0
    ? [...customers].sort((a, b) => b.visits_count - a.visits_count)[0]
    : null;
  const maxVisits = topVisitor?.visits_count || 0;

  const filteredCustomers = customers
    .filter(c => {
      if (customerFilter === 'repeat' && c.visits_count < 2) return false;
      if (customerFilter === 'new' && c.visits_count >= 2) return false;
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(searchQuery) ||
        (c.email && c.email.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return b.visits_count - a.visits_count;
    });

  const kpiCards = [
    {
      label: 'Total visitas',
      value: stats.total_visits,
      hint: stats.total_visits > 0 ? 'Vía NFC y QR' : 'Esperando la 1.ª visita',
      icon: TrendingUp,
      accent: '#2563eb',
      iconBg: 'var(--primary-soft)',
      iconColor: 'var(--primary)'
    },
    {
      label: 'Clientes únicos',
      value: stats.unique_customers,
      hint: `${repeatCount} recurrente${repeatCount === 1 ? '' : 's'} (2+)`,
      icon: Users,
      accent: '#7c3aed',
      iconBg: 'var(--violet-soft)',
      iconColor: 'var(--violet)'
    },
    {
      label: 'Visitas hoy',
      value: stats.today_visits,
      hint: stats.total_visits > 0 ? `${Math.round((stats.today_visits / stats.total_visits) * 100)}% del total` : 'Día en curso',
      icon: Calendar,
      accent: '#059669',
      iconBg: 'var(--emerald-soft)',
      iconColor: 'var(--emerald)',
      valueColor: 'var(--emerald)'
    },
    {
      label: 'Frecuencia',
      value: stats.avg_visits,
      hint: topVisitor ? `Top: ${topVisitor.name.split(' ')[0]} (${topVisitor.visits_count})` : 'Visitas por cliente',
      icon: Award,
      accent: '#0284c7',
      iconBg: 'var(--sky-soft)',
      iconColor: 'var(--sky)'
    }
  ];

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

      {/* Obsidian Hero Venue Banner */}
      <section className="hero-banner">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1.25rem' }}>
          <div style={{ flex: '1 1 300px', minWidth: 0 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '0.65rem' }}>
              <span className="badge badge-dark" style={{ color: '#6ee7b7', borderColor: 'rgba(110,231,183,0.28)' }}>
                <span className="live-dot" /> Geocerca activa · {venue.geofence_radius}m
              </span>
              {venues.length > 1 && (
                <span className="badge badge-dark">{venues.length} locales</span>
              )}
            </div>

            <h1 style={{ fontSize: 'clamp(1.35rem, 2.6vw, 1.75rem)', fontWeight: 800, margin: 0, lineHeight: 1.15 }}>
              {venue.name}
            </h1>
            <p style={{ fontSize: '0.84rem', color: '#cbd5e1', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <MapPin size={14} color="#6ee7b7" /> {venue.address || 'Sin dirección registrada'}
            </p>

            {/* Clean Venue Switcher inside Banner */}
            {venues.length > 1 && (
              <div style={{ marginTop: '0.9rem', maxWidth: '380px' }}>
                <select
                  aria-label="Cambiar de local"
                  value={venue.id}
                  onChange={(e) => {
                    const selected = venues.find(v => v.id === Number(e.target.value));
                    if (selected && onSelectVenue) onSelectVenue(selected);
                  }}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    color: '#ffffff',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    outline: 'none'
                  }}
                >
                  {venues.map((v) => (
                    <option key={v.id} value={v.id} style={{ color: '#0b1221', background: '#ffffff' }}>
                      {v.name}{v.address ? ` — ${v.address}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            {onNavigateToSettings && (
              <button type="button" onClick={() => onNavigateToSettings(true)} className="btn-hero-ghost">
                <PlusCircle size={15} color="#6ee7b7" /> Nuevo local
              </button>
            )}
            <button
              type="button"
              onClick={onNavigateToNfc}
              className="btn-primary btn-emerald"
              style={{ width: 'auto', padding: '10px 18px' }}
            >
              <QrCode size={16} /> Ver QR y NFC
            </button>
          </div>
        </div>
      </section>

      {/* Onboarding Checklist (Only shown when 0 visits yet) */}
      {stats.total_visits === 0 && (
        <section className="surface-card" style={{ padding: '1.25rem 1.4rem', borderColor: 'var(--emerald-border)', background: 'var(--emerald-soft)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.75rem' }}>
            <Sparkles size={17} color="var(--emerald)" />
            <h3 style={{ fontSize: '0.96rem', fontWeight: 700, margin: 0, color: '#065f46' }}>
              Primeros pasos para activar {venue.name}
            </h3>
          </div>
          <div className="landing-steps-grid">
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '0.84rem', color: '#065f46', fontWeight: 600 }}>
              <CheckCircle2 size={18} color="var(--emerald)" /> 1. Local y mapa GPS listos
            </div>
            <button
              type="button"
              onClick={onNavigateToNfc}
              style={{
                display: 'flex', alignItems: 'center', gap: '9px', fontSize: '0.84rem',
                color: 'var(--primary)', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'left'
              }}
            >
              <QrCode size={18} /> 2. Imprime tu tarjeta QR →
            </button>
            <button
              type="button"
              onClick={onNavigateToCheckin}
              style={{
                display: 'flex', alignItems: 'center', gap: '9px', fontSize: '0.84rem',
                color: '#065f46', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'left'
              }}
            >
              <Smartphone size={18} /> 3. Prueba tu 1.er check-in →
            </button>
          </div>
        </section>
      )}

      {/* KPI Metrics Grid with Color Top Accents */}
      <section className="kpi-grid">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="surface-card surface-card-interactive"
              style={{ padding: '1.15rem 1.25rem', borderTop: `3px solid ${kpi.accent}` }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '0.6rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {kpi.label}
                </span>
                <div style={{
                  width: 34, height: 34, borderRadius: '10px',
                  background: kpi.iconBg, color: kpi.iconColor,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <Icon size={17} />
                </div>
              </div>
              <div className="tabular-nums" style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.9rem',
                fontWeight: 800,
                color: kpi.valueColor || 'var(--text-main)',
                lineHeight: 1.08
              }}>
                {kpi.value}
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '5px', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {kpi.hint}
              </span>
            </div>
          );
        })}
      </section>

      {/* Hourly Activity Mini Chart (when visits exist) */}
      {hourlyActivity.length > 0 && (
        <section className="surface-card" style={{ padding: '1.25rem 1.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '7px' }}>
                <BarChart3 size={17} color="var(--primary)" /> Actividad por franja horaria
              </h2>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                Basado en las {recent_visits.length} visitas más recientes (barra verde = hora pico)
              </p>
            </div>
            <span className="badge badge-green">
              <Sparkles size={11} /> Tiempo real
            </span>
          </div>

          <div className="chart-bars">
            {hourlyActivity.map(bucket => (
              <div key={bucket.label} className="chart-bar-col" title={`${bucket.label}–${String(bucket.endHour).padStart(2, '0')}h: ${bucket.count} visitas`}>
                <span className="tabular-nums" style={{ fontSize: '0.7rem', fontWeight: 700, color: bucket.count > 0 ? 'var(--text-secondary)' : 'var(--text-subtle)' }}>
                  {bucket.count > 0 ? bucket.count : ''}
                </span>
                <div className="chart-bar-track">
                  <div
                    className={`chart-bar-fill ${bucket.isPeak ? 'peak' : ''}`}
                    style={{ height: bucket.count > 0 ? `${Math.max(bucket.pct, 14)}%` : '0%' }}
                  />
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {bucket.label}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main Split: Smart Customer Directory & Timeline Visits Feed */}
      <div className="dashboard-split">

        {/* Smart Customer Directory */}
        <section className="surface-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', gap: '8px', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700, margin: 0 }}>Directorio de clientes</h2>
            <button
              type="button"
              onClick={() => setSortBy(prev => prev === 'visits' ? 'name' : 'visits')}
              className="btn-secondary"
              style={{ padding: '4px 10px', fontSize: '0.74rem', borderRadius: '999px' }}
              title="Cambiar orden"
            >
              <ArrowUpDown size={12} /> {sortBy === 'visits' ? 'Más visitas' : 'A–Z'}
            </button>
          </div>

          {/* Search */}
          <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
            <Search size={16} color="var(--text-subtle)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Buscar por nombre, celular o correo..."
              className="input-field"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '38px', background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
            />
          </div>

          {/* Quick Filter Pills */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
            {[
              { id: 'all', label: `Todos (${customers.length})` },
              { id: 'repeat', label: `Recurrentes (${repeatCount})` },
              { id: 'new', label: `Nuevos (${newCount})` }
            ].map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => setCustomerFilter(f.id)}
                className={`filter-pill ${customerFilter === f.id ? 'active' : ''}`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ maxHeight: '420px', overflowY: 'auto', margin: '0 -0.25rem', padding: '0 0.25rem' }}>
            {filteredCustomers.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
                <Users size={28} color="var(--text-subtle)" style={{ margin: '0 auto 0.5rem', display: 'block' }} />
                <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>No hay clientes en este filtro</p>
              </div>
            ) : (
              filteredCustomers.map(cust => {
                const tone = getAvatarTone(cust.name);
                const isVip = maxVisits >= 2 && cust.visits_count === maxVisits;
                return (
                  <div
                    key={cust.id}
                    style={{
                      padding: '11px 8px',
                      borderBottom: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      borderRadius: '10px',
                      transition: 'background 0.14s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0, flex: 1 }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: '12px',
                        background: isVip ? '#fef3c7' : tone.bg,
                        color: isVip ? '#b45309' : tone.fg,
                        fontWeight: 800, fontSize: '0.8rem',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        position: 'relative'
                      }}>
                        {getInitials(cust.name)}
                        {isVip && (
                          <Crown size={11} style={{ position: 'absolute', top: -4, right: -4, background: '#f59e0b', color: '#fff', borderRadius: '50%', padding: '1px' }} />
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <strong style={{ fontSize: '0.92rem', color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {cust.name}
                          </strong>
                          {isVip && (
                            <span className="badge badge-amber" style={{ fontSize: '0.62rem', padding: '1px 6px' }}>VIP</span>
                          )}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', fontSize: '0.77rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          <button
                            type="button"
                            onClick={() => handleCopyPhone(cust.phone)}
                            style={{
                              display: 'inline-flex', alignItems: 'center', gap: '4px',
                              background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                              color: copiedPhone === cust.phone ? 'var(--emerald)' : 'var(--text-muted)',
                              fontSize: '0.77rem', fontWeight: 500
                            }}
                            title="Copiar teléfono"
                          >
                            {copiedPhone === cust.phone ? <Check size={11} /> : <Phone size={11} />}
                            {cust.phone}
                            {copiedPhone !== cust.phone && <Copy size={10} style={{ opacity: 0.55 }} />}
                          </button>
                          {cust.email && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '165px' }}>
                              <Mail size={11} /> {cust.email}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px', flexShrink: 0 }}>
                      <span className={`badge ${cust.visits_count >= 2 ? 'badge-green' : 'badge-neutral'}`} style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
                        {cust.visits_count} {cust.visits_count === 1 ? 'visita' : 'visitas'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setWhatsappTarget({ name: cust.name, phone: cust.phone })}
                        className="btn-secondary btn-whatsapp"
                        style={{ padding: '4px 10px', fontSize: '0.72rem', borderRadius: '8px', gap: '4px' }}
                      >
                        <WhatsAppIcon size={12} /> WhatsApp
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Recent Visits Timeline */}
        <section className="surface-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem', gap: '8px' }}>
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Clock size={17} color="var(--emerald)" /> Visitas recientes
            </h2>
            <button
              type="button"
              onClick={fetchStats}
              className="btn-secondary"
              style={{ padding: '5px 10px', fontSize: '0.75rem', borderRadius: '999px' }}
              title="Actualizar visitas"
            >
              <RefreshCw size={12} /> Actualizar
            </button>
          </div>

          <div style={{ maxHeight: '500px', overflowY: 'auto', margin: '0 -0.25rem', padding: '0 0.25rem' }}>
            {recent_visits.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
                <Calendar size={28} color="var(--text-subtle)" style={{ margin: '0 auto 0.5rem', display: 'block' }} />
                <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>Aún no hay visitas registradas hoy</p>
              </div>
            ) : (
              recent_visits.map(v => {
                const tone = getAvatarTone(v.customer_name);
                return (
                  <div
                    key={v.id}
                    style={{
                      padding: '11px 6px',
                      borderBottom: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      flexWrap: 'wrap'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: '1 1 150px' }}>
                      <div style={{
                        width: 34, height: 34, borderRadius: '10px',
                        background: tone.bg, color: tone.fg,
                        fontWeight: 700, fontSize: '0.75rem',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                      }}>
                        {getInitials(v.customer_name)}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {v.customer_name}
                        </strong>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                          <span style={{ color: 'var(--emerald)', fontWeight: 600 }}>{Math.round(v.distance_meters)}m</span>
                          <span>·</span>
                          <span>{formatRelativeTime(v.created_at)}</span>
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                      <span className="badge badge-neutral" style={{ fontSize: '0.7rem', padding: '3px 8px' }}>
                        #{v.visits_count}
                      </span>
                      {v.customer_phone && (
                        <button
                          type="button"
                          onClick={() => setWhatsappTarget({ name: v.customer_name, phone: v.customer_phone })}
                          className="btn-secondary btn-whatsapp"
                          style={{ padding: '4px 10px', fontSize: '0.72rem', borderRadius: '8px', gap: '4px' }}
                        >
                          <WhatsAppIcon size={12} /> Enviar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

      </div>

      {/* WhatsApp Modal */}
      {whatsappTarget && (
        <WhatsAppModal
          customer={whatsappTarget}
          venueName={venue.name}
          onClose={() => setWhatsappTarget(null)}
        />
      )}

      {/* Copy Phone Toast */}
      {copiedPhone && (
        <div className="toast-banner">
          <CheckCircle2 size={16} color="#34d399" /> Teléfono copiado: {copiedPhone}
        </div>
      )}

    </div>
  );
}
