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

// ── Deterministic Device Hardware Fingerprint (Screen + GPU + WebGL + Canvas) ─
function getDeviceFingerprint() {
  try {
    const parts = [];

    if (typeof window !== 'undefined' && window.screen) {
      parts.push(`${window.screen.width}x${window.screen.height}x${window.screen.colorDepth}x${window.devicePixelRatio || 1}`);
    }

    try {
      parts.push(Intl.DateTimeFormat().resolvedOptions().timeZone || '');
    } catch (e) {}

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

  // GPS
  const [isGettingGps, setIsGettingGps] = useState(false);
  const [gpsError, setGpsError]         = useState(null);
  const [userLocation, setUserLocation] = useState(null);

  // Identity state
  const [isKnownDevice, setIsKnownDevice]             = useState(null);
  const [recognizedCustomer, setRecognizedCustomer]   = useState(null);

  // Form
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
        if (storedPhone) {
          lookupPhone(storedPhone, venueObj);
        }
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
      <div style={{ maxWidth: 440, margin: '2rem auto', padding: '3rem 1.5rem', textAlign: 'center' }}>
        <div className="radar-circle scanning">
          <Smartphone size={28} color="var(--primary)" />
        </div>
        <h3 style={{ fontSize: '1.12rem', fontWeight: 700, marginTop: '1.25rem' }}>
          Conectando con el local...
        </h3>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '4px' }}>
          Un momento por favor
        </p>
      </div>
    );
  }

  // Error
  if (error || !venue) {
    return (
      <div className="surface-card" style={{ padding: '2.5rem 1.5rem', maxWidth: 440, margin: '2rem auto', textAlign: 'center' }}>
        <div style={{
          width: 56, height: 56, borderRadius: '50%', background: 'var(--red-soft)',
          color: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1rem'
        }}>
          <AlertTriangle size={28} />
        </div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Local no encontrado
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.5 }}>
          El código QR o sticker NFC escaneado no coincide con ningún local activo.
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '450px', margin: '0 auto', paddingTop: '0.25rem' }}>

      {/* Digital Pass Header Card */}
      <div
        className="surface-card"
        style={{
          overflow: 'hidden',
          marginBottom: '1rem',
          borderRadius: '20px',
          boxShadow: 'var(--shadow-md)'
        }}
      >
        <div style={{
          background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 55%, #0ea5e9 100%)',
          padding: '1.4rem 1.5rem 1.5rem',
          color: '#ffffff',
          position: 'relative'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem' }}>
            <LocalPassLogo size={26} variant="light" />
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.28)',
              padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 600
            }}>
              <Smartphone size={12} /> NFC · QR
            </span>
          </div>

          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#ffffff', margin: 0, lineHeight: 1.2 }}>
            {venue.name}
          </h1>
          <p style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.88)', marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <MapPin size={13} /> {venue.address}
          </p>
        </div>
      </div>

      {/* Returning Customer Auto Check-in */}
      {isKnownDevice === true && !checkInResult && (
        <div className="surface-card" style={{ padding: '2rem 1.5rem', marginBottom: '1rem', textAlign: 'center', borderRadius: '20px' }}>
          {recognizedCustomer?.name && (
            <div className="badge badge-blue" style={{ marginBottom: '1.25rem', padding: '5px 14px', fontSize: '0.84rem' }}>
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
                Te reconocimos. No necesitas llenar el formulario.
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
        <form onSubmit={handleFormSubmit} className="surface-card" style={{ padding: '1.5rem', marginBottom: '1rem', borderRadius: '20px' }}>
          <div style={{ marginBottom: '1.15rem' }}>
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
              background: 'var(--emerald-soft)',
              border: '1px solid var(--emerald-border)',
              borderRadius: '12px',
              padding: '10px 12px',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <CheckCircle size={20} color="var(--emerald)" style={{ flexShrink: 0 }} />
              <div style={{ fontSize: '0.82rem', color: '#065f46' }}>
                <strong>{returningInfo?.name}</strong> — {returningInfo?.visits_count || 1} visita(s) anteriores.
              </div>
            </div>
          )}

          {/* GPS Status Pill */}
          {isGettingGps && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: 'var(--primary-soft)', border: '1px solid #bfdbfe',
              borderRadius: '10px', padding: '8px 12px', marginBottom: '1rem',
              fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 500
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

          {/* Phone */}
          <div style={{ marginBottom: '1rem' }}>
            <label className="input-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Número de celular *</span>
              {isCheckingPhone && <span style={{ fontSize: '0.73rem', color: 'var(--primary)', fontWeight: 500 }}>Buscando...</span>}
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

          {/* Full Name */}
          <div style={{ marginBottom: '1rem' }}>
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

          {/* Email */}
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
            className="btn-primary"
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

      {/* Success Pass Card */}
      {checkInResult?.success && (
        <div
          className="surface-card"
          style={{
            padding: '2rem 1.5rem',
            textAlign: 'center',
            marginBottom: '1rem',
            borderRadius: '20px',
            borderColor: 'var(--emerald-border)',
            boxShadow: 'var(--shadow-md)'
          }}
        >
          <div style={{
            width: 66, height: 66, borderRadius: '50%',
            background: 'var(--emerald-soft)', border: '2px solid var(--emerald-border)',
            color: 'var(--emerald)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem'
          }}>
            <CheckCircle size={36} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
            ¡Visita confirmada!
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.35rem', lineHeight: 1.5 }}>
            {checkInResult.message}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', textAlign: 'left', marginBottom: '0.85rem' }}>
            <div style={{ background: 'var(--emerald-soft)', border: '1px solid var(--emerald-border)', padding: '12px', borderRadius: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--emerald)', fontSize: '0.74rem', fontWeight: 700, marginBottom: '4px' }}>
                <Award size={14} /> Total visitas
              </div>
              <span className="tabular-nums" style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', fontFamily: 'var(--font-heading)' }}>
                {checkInResult.visits_count}
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {checkInResult.venue_name || venue?.name}
              </span>
            </div>

            <div style={{ background: 'var(--primary-soft)', border: '1px solid #bfdbfe', padding: '12px', borderRadius: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--primary)', fontSize: '0.74rem', fontWeight: 700, marginBottom: '4px' }}>
                <ShieldCheck size={14} /> GPS validado
              </div>
              <span className="tabular-nums" style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', fontFamily: 'var(--font-heading)' }}>
                {distanceMeters ? `${distanceMeters}m` : 'OK'}
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>
                Presencia verificada
              </span>
            </div>
          </div>

          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            background: 'var(--bg-subtle)', padding: '6px 14px', borderRadius: '999px',
            fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500
          }}>
            <Clock size={13} /> Registrado hoy a las {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      )}

      {/* Error Card */}
      {checkInResult && !checkInResult.success && (
        <div
          className="surface-card"
          style={{
            padding: '1.75rem 1.5rem',
            textAlign: 'center',
            marginBottom: '1rem',
            borderRadius: '20px',
            borderColor: 'var(--red-border)',
            background: 'var(--red-soft)'
          }}
        >
          <AlertTriangle size={36} color="var(--red)" style={{ margin: '0 auto 0.65rem', display: 'block' }} />
          <h3 style={{ color: 'var(--red)', marginBottom: '0.4rem', fontSize: '1.08rem', fontWeight: 700 }}>
            {checkInResult.error}
          </h3>
          <p style={{ fontSize: '0.86rem', color: '#991b1b', lineHeight: 1.5 }}>
            {checkInResult.message}
          </p>
        </div>
      )}

      {/* Help Link */}
      <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
        <a
          href="https://wa.me/573183763021?text=Hola,%20tengo%20un%20inconveniente%20registrando%20mi%20visita"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary"
          style={{ borderRadius: '999px', padding: '7px 16px', fontSize: '0.8rem' }}
        >
          <MessageCircle size={14} color="#16a34a" /> ¿Problemas? Escribir a soporte
        </a>
      </div>

    </div>
  );
}
