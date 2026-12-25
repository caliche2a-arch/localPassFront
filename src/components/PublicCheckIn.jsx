import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin, CheckCircle, AlertTriangle, Smartphone, ShieldCheck,
  Navigation, RefreshCw, Clock, Award, User, Phone, Mail, Send, Sparkles, MessageCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { API_BASE_URL } from '../config';
import { LocalPassLogo } from './LocalPassLogo';

// ── Cookie Helpers ──────────────────────────────────────────────────────────
function getCookie(name) {
  try {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
  } catch (e) {}
  return null;
}

function setCookie(name, value, days = 365) {
  try {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
  } catch (e) {}
}

// ── Deterministic Device Hardware Fingerprint ───────────────────────────────
function getDeviceFingerprint() {
  try {
    const parts = [];
    if (typeof window !== 'undefined' && window.screen) {
      parts.push(`${window.screen.width}x${window.screen.height}x${window.screen.colorDepth}x${window.devicePixelRatio || 1}`);
    }
    try { parts.push(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch (e) {}
    if (typeof navigator !== 'undefined') {
      parts.push(navigator.language || '');
      parts.push(navigator.hardwareConcurrency || '');
      parts.push(navigator.platform || '');
    }
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        if (debugInfo) {
          parts.push(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '');
          parts.push(gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || '');
        }
      }
    } catch (e) {}
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 160;
      canvas.height = 40;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillStyle = '#6366f1';
        ctx.fillRect(10, 5, 50, 20);
        ctx.fillStyle = '#ec4899';
        ctx.fillText('LocalPass.nfc', 2, 10);
        parts.push(canvas.toDataURL());
      }
    } catch (e) {}
    const str = parts.join('###');
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) + hash) + str.charCodeAt(i);
      hash = hash & hash;
    }
    return 'fp_' + Math.abs(hash).toString(36);
  } catch (e) {
    return 'fp_fallback';
  }
}

// ── Multi-Layer Device ID ───────────────────────────────────────────────────
function getOrCreateDeviceId() {
  let id = null;
  try { id = localStorage.getItem('localpass_device_id'); } catch (e) {}
  if (!id) id = getCookie('localpass_device_id');
  if (!id) {
    try { id = sessionStorage.getItem('localpass_device_id'); } catch (e) {}
  }
  if (!id) {
    id = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
  }
  try { localStorage.setItem('localpass_device_id', id); } catch (e) {}
  try { sessionStorage.setItem('localpass_device_id', id); } catch (e) {}
  setCookie('localpass_device_id', id);
  return id;
}

// ── Multi-Layer Phone ───────────────────────────────────────────────────────
function getStoredPhone(venueSlug) {
  let phone = '';
  try {
    phone = localStorage.getItem(`localpass_phone_${venueSlug}`) ||
            localStorage.getItem('localpass_phone') || '';
  } catch (e) {}
  if (!phone) {
    phone = getCookie(`localpass_phone_${venueSlug}`) || getCookie('localpass_phone') || '';
  }
  if (!phone) {
    try {
      phone = sessionStorage.getItem(`localpass_phone_${venueSlug}`) ||
              sessionStorage.getItem('localpass_phone') || '';
    } catch (e) {}
  }
  return phone;
}

function saveCustomerPhone(venueSlug, phone) {
  if (!phone) return;
  try {
    localStorage.setItem(`localpass_phone_${venueSlug}`, phone);
    localStorage.setItem('localpass_phone', phone);
  } catch (e) {}
  try {
    sessionStorage.setItem(`localpass_phone_${venueSlug}`, phone);
    sessionStorage.setItem('localpass_phone', phone);
  } catch (e) {}
  setCookie(`localpass_phone_${venueSlug}`, phone);
  setCookie('localpass_phone', phone);
}

function getStoredName() {
  try {
    return localStorage.getItem('localpass_customer_name') || getCookie('localpass_customer_name') || '';
  } catch (e) { return ''; }
}

function saveCustomerName(name) {
  if (!name) return;
  try { localStorage.setItem('localpass_customer_name', name); } catch (e) {}
  setCookie('localpass_customer_name', name);
}

export function PublicCheckIn({ venueSlug = 'cafe-gourmet-central' }) {
  const cleanSlug = String(venueSlug).split('?')[0].replace(/\/+$/, '').trim();

  const [venue, setVenue]               = useState(null);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);

  const [isGettingGps, setIsGettingGps] = useState(false);
  const [gpsError, setGpsError]         = useState(null);
  const [userLocation, setUserLocation] = useState(null);

  const [isKnownDevice, setIsKnownDevice]             = useState(null);
  const [recognizedCustomer, setRecognizedCustomer]   = useState(null);

  const [phone, setPhone] = useState(getStoredPhone(cleanSlug));
  const [name, setName]   = useState(getStoredName());
  const [email, setEmail] = useState('');
  const [isCheckingPhone, setIsCheckingPhone]             = useState(false);
  const [isReturningIdentified, setIsReturningIdentified] = useState(false);
  const [returningInfo, setReturningInfo]                 = useState(null);

  const [submitting, setSubmitting]       = useState(false);
  const [checkInResult, setCheckInResult] = useState(null);

  const deviceId = useRef(getOrCreateDeviceId());
  const fingerprint = useRef(getDeviceFingerprint());

  useEffect(() => {
    fetchVenueInfo();
  }, [cleanSlug]);

  const fetchVenueInfo = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/public/venue/${cleanSlug}`);
      if (!res.ok) throw new Error('No se pudo encontrar la información del local');
      const data = await res.json();
      setVenue(data);
      await checkDeviceAndStart(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const checkDeviceAndStart = async (venueObj) => {
    try {
      const storedPhone = getStoredPhone(venueObj.slug);
      let verifyUrl = `${API_BASE_URL}/api/public/verify-customer?slug=${encodeURIComponent(venueObj.slug)}&device_id=${encodeURIComponent(deviceId.current)}&fingerprint=${encodeURIComponent(fingerprint.current)}`;
      if (storedPhone) {
        verifyUrl += `&phone=${encodeURIComponent(storedPhone)}`;
      }
      const res = await fetch(verifyUrl);
      const data = await res.json();

      if (data.exists) {
        setIsKnownDevice(true);
        setRecognizedCustomer(data);
        if (data.name) saveCustomerName(data.name);
        if (data.phone) saveCustomerPhone(venueObj.slug, data.phone);
        startGpsAndCheckin(venueObj);
      } else {
        setIsKnownDevice(false);
        if (storedPhone) lookupPhone(storedPhone, venueObj);
        startGpsOnly();
      }
    } catch (e) {
      setIsKnownDevice(false);
      startGpsOnly();
    }
  };

  const lookupPhone = async (phoneVal, venueObj = venue) => {
    const clean = String(phoneVal).replace(/[^0-9]/g, '');
    if (clean.length >= 7 && venueObj) {
      try {
        setIsCheckingPhone(true);
        const res = await fetch(`${API_BASE_URL}/api/public/verify-customer?slug=${encodeURIComponent(venueObj.slug)}&phone=${encodeURIComponent(clean)}&fingerprint=${encodeURIComponent(fingerprint.current)}`);
        const data = await res.json();
        if (data.exists) {
          setName(data.name || '');
          setIsReturningIdentified(true);
          setReturningInfo(data);
          saveCustomerPhone(venueObj.slug, clean);
          if (data.name) saveCustomerName(data.name);
        } else {
          setIsReturningIdentified(false);
          setReturningInfo(null);
        }
      } catch (e) {
      } finally {
        setIsCheckingPhone(false);
      }
    } else if (clean.length < 7) {
      setIsReturningIdentified(false);
      setReturningInfo(null);
    }
  };

  const handlePhoneInputChange = (e) => {
    const val = e.target.value;
    setPhone(val);
    const clean = val.replace(/[^0-9]/g, '');
    if (clean.length >= 10) {
      lookupPhone(clean, venue);
    } else if (clean.length < 7) {
      setIsReturningIdentified(false);
      setReturningInfo(null);
    }
  };

  const startGpsAndCheckin = (venueObj) => {
    setIsGettingGps(true);
    setGpsError(null);

    if (!navigator.geolocation) {
      setGpsError('Tu navegador no soporta geolocalización GPS');
      setIsGettingGps(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        setIsGettingGps(false);
        const dist = calculateHaversine(coords.lat, coords.lng, venueObj.latitude, venueObj.longitude);
        if (dist <= venueObj.geofence_radius) {
          await doCheckin(coords, venueObj);
        }
      },
      (err) => {
        console.warn('GPS Error:', err.message);
        setGpsError('Activa el GPS de tu celular para registrar tu visita automáticamente.');
        setIsGettingGps(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  };

  const startGpsOnly = () => {
    if (!navigator.geolocation) return;
    setIsGettingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setIsGettingGps(false);
      },
      () => {
        setIsGettingGps(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  };

  const doCheckin = async (coords, venueObj, formData = {}) => {
    setSubmitting(true);
    setCheckInResult(null);

    const submitPhone = formData.phone || phone || getStoredPhone(venueObj.slug) || undefined;
    const submitName  = formData.name || name || getStoredName() || undefined;

    try {
      const res = await fetch(`${API_BASE_URL}/api/public/checkin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: venueObj.slug,
          device_id: deviceId.current,
          fingerprint: fingerprint.current,
          name: submitName,
          phone: submitPhone,
          email: formData.email || email || undefined,
          user_lat: coords.lat,
          user_lng: coords.lng
        })
      });

      const data = await res.json();

      if (res.ok) {
        if (submitPhone) saveCustomerPhone(venueObj.slug, submitPhone);
        if (submitName) saveCustomerName(submitName);

        setCheckInResult({
          success: true,
          message: data.message,
          visits_count: data.visits_count,
          is_first_visit: data.is_first_visit,
          venue_name: data.venue_name,
          customer_name: data.customer_name
        });
        try { confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } }); } catch (e) {}
      } else {
        setCheckInResult({
          success: false,
          error: data.error || 'Error al validar la visita',
          message: data.message || 'Ocurrió un error inesperado.'
        });
      }
    } catch (err) {
      setCheckInResult({
        success: false,
        error: 'Error de conexión',
        message: 'No se pudo contactar al servidor. Verifica tu conexión a internet.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!userLocation) {
      alert('Espera un momento mientras se verifica tu ubicación GPS.');
      return;
    }
    await doCheckin(userLocation, venue, { name, phone, email });
  };

  const calculateHaversine = (lat1, lon1, lat2, lon2) => {
    const R = 6371000;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
  };

  const distanceMeters = userLocation && venue
    ? calculateHaversine(userLocation.lat, userLocation.lng, venue.latitude, venue.longitude)
    : null;
  const isWithinRadius = distanceMeters !== null && distanceMeters <= (venue?.geofence_radius || 50);

  // Loading
  if (loading) {
    return (
      <div className="surface-card" style={{ maxWidth: 460, width: '100%', margin: '0 auto', padding: '3rem 2rem', textAlign: 'center', borderRadius: '24px', boxShadow: 'var(--shadow-lg)' }}>
        <div className="radar-circle scanning">
          <Smartphone size={28} color="var(--primary)" />
        </div>
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginTop: '1.25rem' }}>
          Conectando con el local...
        </h3>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '5px' }}>
          Un momento por favor
        </p>
      </div>
    );
  }

  // Error
  if (error || !venue) {
    return (
      <div className="surface-card" style={{ padding: '2.75rem 2rem', maxWidth: 480, width: '100%', margin: '0 auto', textAlign: 'center', borderRadius: '24px', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%', background: 'var(--red-soft)',
          color: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1rem'
        }}>
          <AlertTriangle size={28} />
        </div>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Local no encontrado
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.55 }}>
          El código QR o sticker NFC escaneado no coincide con ningún local activo.
        </p>
      </div>
    );
  }

  const currentStep = checkInResult?.success ? 3 : isWithinRadius ? 2 : 1;

  return (
    <div style={{ width: '100%', maxWidth: '940px', margin: '0 auto' }}>

      {/* Spacious Responsive Check-In Stage (2-Col Desktop / Edge-to-Edge Mobile Pass) */}
      <div className="checkin-stage-card">
        {/* Left: Obsidian Venue Welcome & Live Steps */}
        <div className="checkin-stage-left">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '8px' }}>
              <LocalPassLogo size={28} variant="light" />
              <span className="badge badge-dark" style={{ color: '#6ee7b7', borderColor: 'rgba(110,231,183,0.3)' }}>
                <span className="live-dot" /> NFC · QR
              </span>
            </div>

            <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '6px' }}>
              Pase de visita
            </div>
            <h1 style={{ fontSize: 'clamp(1.45rem, 3vw, 2rem)', fontWeight: 800, color: '#ffffff', margin: 0, lineHeight: 1.15 }}>
              {venue.name}
            </h1>
            <p style={{ fontSize: '0.88rem', color: '#cbd5e1', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={15} color="#6ee7b7" style={{ flexShrink: 0 }} /> {venue.address}
            </p>
          </div>

          {/* Desktop Vertical Step Guide */}
          <div className="checkin-desktop-steps">
            {[
              { n: 1, title: 'Validación GPS', desc: `Confirmamos que estás en un radio de ${venue.geofence_radius}m` },
              { n: 2, title: 'Registro rápido', desc: 'Solo la primera vez; luego será automático' },
              { n: 3, title: 'Visita confirmada', desc: 'Suma visitas en este establecimiento' }
            ].map((s) => {
              const done = currentStep >= s.n;
              return (
                <div
                  key={s.n}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    padding: '10px 12px',
                    borderRadius: '14px',
                    background: done ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${done ? 'rgba(110,231,183,0.28)' : 'rgba(255,255,255,0.06)'}`
                  }}
                >
                  <span style={{
                    width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.76rem', fontWeight: 800,
                    background: done ? '#10b981' : 'rgba(255,255,255,0.1)',
                    color: '#ffffff'
                  }}>
                    {s.n}
                  </span>
                  <div>
                    <div style={{ fontSize: '0.86rem', fontWeight: 700, color: done ? '#ffffff' : '#cbd5e1' }}>
                      {s.title}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '1px' }}>
                      {s.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile Compact Step Indicator */}
          <div className="checkin-mobile-steps">
            {[
              { n: 1, label: 'Ubicación' },
              { n: 2, label: 'Registro' },
              { n: 3, label: 'Listo' }
            ].map((s, idx) => {
              const done = currentStep >= s.n;
              return (
                <React.Fragment key={s.n}>
                  <span style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: done ? (s.n === 3 ? '#10b981' : 'rgba(255,255,255,0.22)') : 'rgba(255,255,255,0.07)',
                    color: done ? '#ffffff' : '#64748b',
                    whiteSpace: 'nowrap'
                  }}>
                    {s.n}. {s.label}
                  </span>
                  {idx < 2 && <span style={{ flex: 1, height: '1px', background: done ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.08)' }} />}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Right: Generous Form / Auto-Checkin / Result Surface */}
        <div className="checkin-stage-right">

          {/* Returning Customer Auto Check-in */}
          {isKnownDevice === true && !checkInResult && (
            <div style={{ textAlign: 'center', padding: '0.75rem 0' }}>
              {recognizedCustomer?.name && (
                <div className="badge badge-blue" style={{ marginBottom: '1.1rem', padding: '5px 14px', fontSize: '0.84rem' }}>
                  <Sparkles size={13} /> ¡Hola, {recognizedCustomer.name}!
                </div>
              )}

              {isGettingGps || submitting ? (
                <div>
                  <div className="radar-circle scanning">
                    {submitting ? <CheckCircle size={28} color="var(--primary)" /> : <Navigation size={24} color="var(--primary)" />}
                  </div>
                  <p style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '1.1rem' }}>
                    {submitting ? 'Registrando tu visita...' : 'Verificando tu ubicación...'}
                  </p>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Dispositivo reconocido. Registro automático sin formulario.
                  </p>
                </div>
              ) : gpsError ? (
                <div>
                  <div style={{
                    width: 56, height: 56, borderRadius: '50%', background: 'var(--amber-soft)',
                    color: 'var(--amber)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 0.85rem'
                  }}>
                    <AlertTriangle size={26} />
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500, marginBottom: '1rem' }}>
                    {gpsError}
                  </p>
                  <button type="button" onClick={() => startGpsAndCheckin(venue)} className="btn-primary" style={{ width: 'auto', padding: '10px 20px' }}>
                    <RefreshCw size={15} /> Activar GPS y reintentar
                  </button>
                </div>
              ) : distanceMeters !== null && !isWithinRadius ? (
                <div>
                  <div className="radar-circle invalid">
                    <AlertTriangle size={30} color="var(--red)" />
                  </div>
                  <div style={{ marginTop: '1rem' }}>
                    <span className="badge badge-red" style={{ fontSize: '0.8rem', padding: '5px 12px' }}>
                      Fuera de rango · {distanceMeters}m del local
                    </span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.6rem', marginBottom: '1rem' }}>
                    Acércate al establecimiento. El límite es {venue.geofence_radius} metros.
                  </p>
                  <button type="button" onClick={() => startGpsAndCheckin(venue)} className="btn-secondary">
                    <RefreshCw size={14} /> Reintentar
                  </button>
                </div>
              ) : null}
            </div>
          )}

          {/* New / Reconnecting Customer Form */}
          {isKnownDevice === false && !checkInResult && (
            <form onSubmit={handleFormSubmit}>
              <div style={{ marginBottom: '1.1rem' }}>
                <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
                  {isReturningIdentified ? '¡Qué bueno verte de nuevo!' : 'Registra tu visita'}
                </h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {isReturningIdentified
                    ? `Confirma tus datos para sumar tu visita en ${venue.name}.`
                    : 'Solo la primera vez. Tus próximas visitas serán automáticas.'}
                </p>
              </div>

              {isReturningIdentified && (
                <div style={{
                  background: 'var(--emerald-soft)', border: '1px solid var(--emerald-border)',
                  borderRadius: '12px', padding: '10px 12px', marginBottom: '1rem',
                  display: 'flex', alignItems: 'center', gap: '10px'
                }}>
                  <CheckCircle size={20} color="var(--emerald)" style={{ flexShrink: 0 }} />
                  <div style={{ fontSize: '0.82rem', color: '#065f46' }}>
                    <strong>{returningInfo?.name}</strong> — {returningInfo?.visits_count || 1} visita(s) anteriores.
                  </div>
                </div>
              )}

              {/* GPS Status */}
              {isGettingGps && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  background: 'var(--primary-soft)', border: '1px solid #a7f3d0',
                  borderRadius: '10px', padding: '8px 12px', marginBottom: '1rem',
                  fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600
                }}>
                  <Navigation size={14} className="spin" /> Verificando tu ubicación GPS...
                </div>
              )}
              {userLocation && isWithinRadius && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  background: 'var(--emerald-soft)', border: '1px solid var(--emerald-border)',
                  borderRadius: '10px', padding: '8px 12px', marginBottom: '1rem',
                  fontSize: '0.8rem', color: 'var(--emerald)', fontWeight: 600
                }}>
                  <ShieldCheck size={15} /> Ubicación verificada — estás en el local
                </div>
              )}
              {userLocation && !isWithinRadius && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  background: 'var(--amber-soft)', border: '1px solid var(--amber-border)',
                  borderRadius: '10px', padding: '8px 12px', marginBottom: '1rem',
                  fontSize: '0.8rem', color: 'var(--amber)', fontWeight: 600
                }}>
                  <AlertTriangle size={15} /> Estás a {distanceMeters}m (máx. {venue.geofence_radius}m)
                </div>
              )}

              <div style={{ marginBottom: '0.95rem' }}>
                <label className="input-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Número de celular *</span>
                  {isCheckingPhone && <span style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: 500 }}>Buscando...</span>}
                </label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} color="var(--text-subtle)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  <input
                    type="tel"
                    required
                    placeholder="Ej: 300 123 4567"
                    className="input-field"
                    style={{ paddingLeft: '38px' }}
                    value={phone}
                    onChange={handlePhoneInputChange}
                    onBlur={() => lookupPhone(phone, venue)}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '0.95rem' }}>
                <label className="input-label">Nombre completo *</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} color="var(--text-subtle)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    required
                    placeholder="Ej: María Gómez"
                    className="input-field"
                    style={{ paddingLeft: '38px' }}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>

              {!isReturningIdentified && (
                <div style={{ marginBottom: '1.25rem' }}>
                  <label className="input-label">
                    Correo electrónico <span style={{ fontWeight: 400, color: 'var(--text-subtle)' }}>(opcional)</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} color="var(--text-subtle)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                    <input
                      type="email"
                      placeholder="Ej: maria@correo.com"
                      className="input-field"
                      style={{ paddingLeft: '38px' }}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || (!userLocation && !isGettingGps)}
                className="btn-primary btn-emerald"
                style={{ padding: '13px 20px', fontSize: '0.95rem' }}
              >
                {submitting ? (
                  <><RefreshCw size={16} className="spin" /> Confirmando visita...</>
                ) : isGettingGps ? (
                  <><Navigation size={16} /> Esperando GPS...</>
                ) : !userLocation ? (
                  'Activa tu ubicación GPS'
                ) : !isWithinRadius ? (
                  `Fuera de rango (${distanceMeters}m del local)`
                ) : isReturningIdentified ? (
                  <><Sparkles size={17} /> Confirmar visita de {name.split(' ')[0]}</>
                ) : (
                  <><Send size={17} /> Registrar mi visita</>
                )}
              </button>
            </form>
          )}

          {/* Success Ticket with Perforation */}
          {checkInResult?.success && (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 64, height: 64, borderRadius: '50%',
                background: 'var(--emerald-soft)', border: '2px solid var(--emerald-border)',
                color: 'var(--emerald)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 0.9rem'
              }}>
                <CheckCircle size={34} />
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.3rem' }}>
                ¡Visita confirmada!
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
                {checkInResult.message}
              </p>

              <div className="pass-perforation" />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', textAlign: 'left', marginBottom: '1rem' }}>
                <div style={{ background: 'var(--emerald-soft)', border: '1px solid var(--emerald-border)', padding: '12px', borderRadius: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--emerald)', fontSize: '0.72rem', fontWeight: 700, marginBottom: '4px' }}>
                    <Award size={14} /> TOTAL VISITAS
                  </div>
                  <span className="tabular-nums" style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--text-main)', fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>
                    {checkInResult.visits_count}
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '2px' }}>
                    {checkInResult.venue_name || venue?.name}
                  </span>
                </div>

                <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', padding: '12px', borderRadius: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-secondary)', fontSize: '0.72rem', fontWeight: 700, marginBottom: '4px' }}>
                    <ShieldCheck size={14} /> GPS VALIDADO
                  </div>
                  <span className="tabular-nums" style={{ fontSize: '1.7rem', fontWeight: 800, color: 'var(--text-main)', fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>
                    {distanceMeters ? `${distanceMeters}m` : 'OK'}
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>
                    Presencia real
                  </span>
                </div>
              </div>

              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                background: 'var(--bg-subtle)', padding: '6px 14px', borderRadius: '999px',
                fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600
              }}>
                <Clock size={13} /> Registrado hoy · {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          )}

          {/* Error State */}
          {checkInResult && !checkInResult.success && (
            <div style={{
              padding: '1.25rem',
              textAlign: 'center',
              borderRadius: '16px',
              border: '1px solid var(--red-border)',
              background: 'var(--red-soft)'
            }}>
              <AlertTriangle size={34} color="var(--red)" style={{ margin: '0 auto 0.6rem', display: 'block' }} />
              <h3 style={{ color: 'var(--red)', marginBottom: '0.35rem', fontSize: '1.05rem', fontWeight: 700 }}>
                {checkInResult.error}
              </h3>
              <p style={{ fontSize: '0.86rem', color: '#991b1b', lineHeight: 1.5, margin: 0 }}>
                {checkInResult.message}
              </p>
            </div>
          )}

        </div>
      </div>

      {/* Help Link */}
      <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
        <a
          href="https://wa.me/573183763021?text=Hola,%20tengo%20un%20inconveniente%20registrando%20mi%20visita"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-hero-ghost"
          style={{ borderRadius: '999px', padding: '8px 18px', fontSize: '0.82rem' }}
        >
          <MessageCircle size={15} color="#4ade80" /> ¿Problemas? Escribir a soporte
        </a>
      </div>

    </div>
  );
}
