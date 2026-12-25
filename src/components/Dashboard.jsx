import React, { useState, useEffect } from 'react';
import {
  Users, Calendar, TrendingUp, Award, Search, RefreshCw,
  ShieldCheck, MapPin, Lock, LogIn, X, PlusCircle, QrCode, Store, Phone, Mail, Clock
} from 'lucide-react';
import { API_BASE_URL } from '../config';
import { LocalPassMark } from './LocalPassLogo';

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
          borderRadius: '20px',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        {/* Header */}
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
              <h3 style={{ fontWeight: 700, fontSize: '1.02rem', margin: 0 }}>Enviar mensaje por WhatsApp</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {customer.name} · {customer.phone}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'var(--bg-subtle)', border: 'none', borderRadius: '8px',
              cursor: 'pointer', color: 'var(--text-muted)', padding: '6px',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Message Editor */}
        <label className="input-label">Mensaje</label>
        <textarea
          value={message}
          onChange={e => setMessage(e.target.value)}
          rows={4}
          className="input-field"
          style={{ resize: 'vertical', fontSize: '0.9rem', lineHeight: '1.5' }}
        />

        {/* Quick Templates */}
        <div style={{ marginTop: '0.9rem', marginBottom: '1.25rem' }}>
          <p style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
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

        {/* Actions */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="button" onClick={onClose} className="btn-secondary" style={{ flex: 1 }}>
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSend}
            className="btn-primary btn-whatsapp"
            style={{ flex: 2, width: 'auto' }}
          >
            <WhatsAppIcon size={17} /> Abrir WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}

export function Dashboard({ token, venueId, venues = [], onSelectVenue, onNavigateToNfc, onNavigateToSettings, onOpenAuth }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [whatsappTarget, setWhatsappTarget] = useState(null);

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

  // Unauthenticated Welcome State
  if (!token) {
    return (
      <div className="page-container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
        <div
          className="surface-card"
          style={{
            padding: '2.75rem 2rem',
            textAlign: 'center',
            maxWidth: 520,
            margin: '0 auto',
            borderRadius: '22px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.25rem' }}>
            <LocalPassMark size={56} />
          </div>
          <span className="badge badge-blue" style={{ marginBottom: '0.85rem' }}>
            <Lock size={12} /> Panel privado del local
          </span>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.6rem' }}>
            Controla las visitas de tu negocio
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', lineHeight: '1.6', marginBottom: '1.75rem' }}>
            Inicia sesión para ver tus estadísticas en tiempo real, clientes registrados y escribirles directo por WhatsApp.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="btn-primary"
            style={{ width: 'auto', padding: '12px 26px', margin: '0 auto' }}
          >
            <LogIn size={17} /> Iniciar sesión o crear cuenta
          </button>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '0.75rem',
            marginTop: '2rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--border)',
            fontSize: '0.78rem',
            color: 'var(--text-muted)'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
              <QrCode size={18} color="var(--primary)" />
              <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>QR y NFC</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
              <ShieldCheck size={18} color="var(--emerald)" />
              <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Geocerca GPS</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
              <Users size={18} color="var(--sky)" />
              <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Clientes fieles</span>
            </div>
          </div>
        </div>
      </div>
    );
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
      <div className="surface-card" style={{ padding: '3rem 2rem', textAlign: 'center', maxWidth: 520, margin: '2rem auto' }}>
        <div style={{
          width: 56, height: 56, borderRadius: '16px', background: 'var(--primary-soft)',
          color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1rem'
        }}>
          <Store size={28} />
        </div>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Crea tu primer local
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', margin: '0 auto 1.5rem', maxWidth: 380 }}>
          Registra la ubicación de tu negocio para activar tu código QR, etiquetas NFC y empezar a recibir visitas.
        </p>
        {onNavigateToSettings && (
          <button
            type="button"
            onClick={() => onNavigateToSettings(true)}
            className="btn-primary"
            style={{ width: 'auto', padding: '11px 24px' }}
          >
            <PlusCircle size={17} /> Registrar mi primer local
          </button>
        )}
      </div>
    );
  }

  const { venue, stats, customers, recent_visits } = data;

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery) ||
    (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const kpiCards = [
    {
      label: 'Total visitas',
      value: stats.total_visits,
      hint: 'Vía NFC y QR',
      icon: TrendingUp,
      iconBg: 'var(--primary-soft)',
      iconColor: 'var(--primary)'
    },
    {
      label: 'Clientes únicos',
      value: stats.unique_customers,
      hint: 'Contactos guardados',
      icon: Users,
      iconBg: 'var(--violet-soft)',
      iconColor: 'var(--violet)'
    },
    {
      label: 'Visitas hoy',
      value: stats.today_visits,
      hint: 'Día en curso',
      icon: Calendar,
      iconBg: 'var(--emerald-soft)',
      iconColor: 'var(--emerald)',
      valueColor: 'var(--emerald)'
    },
    {
      label: 'Frecuencia',
      value: stats.avg_visits,
      hint: 'Visitas por cliente',
      icon: Award,
      iconBg: 'var(--sky-soft)',
      iconColor: 'var(--sky)'
    }
  ];

  return (
    <div className="page-container">

      {/* Clean Header & Venue Switcher */}
      <div
        className="surface-card"
        style={{
          padding: '1.35rem 1.5rem',
          marginBottom: '1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '1.25rem'
        }}
      >
        <div style={{ flex: '1 1 300px', minWidth: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '0.6rem' }}>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0 }}>
              Resumen de tu local
            </h1>
            <span className="badge badge-green">
              <ShieldCheck size={12} /> Radio {venue.geofence_radius}m
            </span>
          </div>

          <label className="input-label" htmlFor="dashboard-venue-select" style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '5px' }}>
            Local seleccionado
          </label>
          <select
            id="dashboard-venue-select"
            value={venue.id}
            onChange={(e) => {
              const selected = venues.find(v => v.id === Number(e.target.value));
              if (selected && onSelectVenue) onSelectVenue(selected);
            }}
            className="input-field"
            style={{
              fontWeight: 600,
              fontSize: '0.96rem',
              padding: '10px 14px',
              maxWidth: '460px',
              background: 'var(--bg-subtle)',
              borderColor: 'var(--border)'
            }}
          >
            {venues && venues.length > 0 ? (
              venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}{v.address ? ` — ${v.address}` : ''}
                </option>
              ))
            ) : (
              <option value={venue.id}>
                {venue.name}{venue.address ? ` — ${venue.address}` : ''}
              </option>
            )}
          </select>

          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
            <MapPin size={13} color="var(--text-subtle)" />
            <span>{venue.address || 'Sin dirección registrada'}</span>
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          {onNavigateToSettings && (
            <button
              type="button"
              onClick={() => onNavigateToSettings(true)}
              className="btn-secondary"
              style={{ padding: '10px 15px' }}
            >
              <PlusCircle size={16} color="var(--emerald)" /> Nuevo local
            </button>
          )}
          <button
            type="button"
            onClick={onNavigateToNfc}
            className="btn-primary"
            style={{ width: 'auto', padding: '10px 18px' }}
          >
            <QrCode size={16} /> Ver QR y NFC
          </button>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="kpi-grid" style={{ marginBottom: '1.25rem' }}>
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="surface-card surface-card-interactive" style={{ padding: '1.15rem 1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '0.65rem' }}>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>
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
                fontSize: '1.85rem',
                fontWeight: 800,
                color: kpi.valueColor || 'var(--text-main)',
                lineHeight: 1.1
              }}>
                {kpi.value}
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginTop: '4px', display: 'block' }}>
                {kpi.hint}
              </span>
            </div>
          );
        })}
      </div>

      {/* Main Split: Customer Directory & Recent Visits */}
      <div className="dashboard-split">

        {/* Customer Directory */}
        <section className="surface-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem', gap: '8px', flexWrap: 'wrap' }}>
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700, margin: 0 }}>Directorio de clientes</h2>
            <span className="badge badge-blue">{filteredCustomers.length} registrados</span>
          </div>

          <div style={{ position: 'relative', marginBottom: '0.85rem' }}>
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

          <div style={{ maxHeight: '430px', overflowY: 'auto', margin: '0 -0.25rem', padding: '0 0.25rem' }}>
            {filteredCustomers.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
                <Users size={28} color="var(--text-subtle)" style={{ margin: '0 auto 0.5rem', display: 'block' }} />
                <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>No se encontraron clientes</p>
              </div>
            ) : (
              filteredCustomers.map(cust => {
                const tone = getAvatarTone(cust.name);
                return (
                  <div
                    key={cust.id}
                    style={{
                      padding: '11px 6px',
                      borderBottom: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '11px', minWidth: 0, flex: 1 }}>
                      <div style={{
                        width: 38, height: 38, borderRadius: '50%',
                        background: tone.bg, color: tone.fg,
                        fontWeight: 700, fontSize: '0.8rem',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                      }}>
                        {getInitials(cust.name)}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ fontSize: '0.92rem', color: 'var(--text-main)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {cust.name}
                        </strong>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                            <Phone size={11} /> {cust.phone}
                          </span>
                          {cust.email && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '170px' }}>
                              <Mail size={11} /> {cust.email}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '5px', flexShrink: 0 }}>
                      <span className="badge badge-green" style={{ fontSize: '0.7rem', padding: '2px 8px' }}>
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

        {/* Recent Visits Feed */}
        <section className="surface-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem', gap: '8px' }}>
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Clock size={17} color="var(--emerald)" /> Visitas recientes
            </h2>
            <button
              type="button"
              onClick={fetchStats}
              className="btn-secondary"
              style={{ padding: '5px 10px', fontSize: '0.76rem' }}
              title="Actualizar visitas"
            >
              <RefreshCw size={13} /> Actualizar
            </button>
          </div>

          <div style={{ maxHeight: '482px', overflowY: 'auto', margin: '0 -0.25rem', padding: '0 0.25rem' }}>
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
                        width: 34, height: 34, borderRadius: '50%',
                        background: tone.bg, color: tone.fg,
                        fontWeight: 700, fontSize: '0.76rem',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                      }}>
                        {getInitials(v.customer_name)}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {v.customer_name}
                        </strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <MapPin size={11} /> {Math.round(v.distance_meters)}m ·{' '}
                          {new Date(v.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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

    </div>
  );
}
