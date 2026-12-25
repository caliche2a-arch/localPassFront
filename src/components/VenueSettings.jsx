import React, { useState, useEffect } from 'react';
import {
  Navigation, Save, Check, AlertTriangle, PlusCircle, Building2,
  Lock, LogIn, MapPin, ShieldCheck, Pencil
} from 'lucide-react';
import { MapPicker } from './MapPicker';
import { API_BASE_URL } from '../config';

function getRadiusLabel(r) {
  const n = Number(r);
  if (n <= 40) return 'Interior exacto del local';
  if (n <= 90) return 'Local + terraza o andén cercano';
  if (n <= 180) return 'Zona amplia o centro comercial';
  return 'Cuadra completa (radio extendido)';
}

export function VenueSettings({ token, venue, venues = [], onVenueUpdated, onSelectVenue, onOpenAuth, initialIsCreatingNew = false }) {
  const [isCreatingNew, setIsCreatingNew] = useState(initialIsCreatingNew);

  const [name, setName] = useState(venue ? venue.name : '');
  const [address, setAddress] = useState(venue ? venue.address : '');
  const [latitude, setLatitude] = useState(venue ? venue.latitude : 6.2442);
  const [longitude, setLongitude] = useState(venue ? venue.longitude : -75.5812);
  const [geofenceRadius, setGeofenceRadius] = useState(venue ? venue.geofence_radius : 50);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [gettingLocation, setGettingLocation] = useState(false);

  useEffect(() => {
    if (initialIsCreatingNew) startNewVenue();
  }, [initialIsCreatingNew]);

  useEffect(() => {
    if (venue && !isCreatingNew) {
      setName(venue.name);
      setAddress(venue.address);
      setLatitude(venue.latitude);
      setLongitude(venue.longitude);
      setGeofenceRadius(venue.geofence_radius);
    }
  }, [venue, isCreatingNew]);

  const startNewVenue = () => {
    setIsCreatingNew(true);
    setName('');
    setAddress('');
    setLatitude(6.2442);
    setLongitude(-75.5812);
    setGeofenceRadius(50);
    setMessage(null);
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Tu navegador no soporta geolocalización');
      return;
    }

    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        setGettingLocation(false);
        setMessage({ type: 'success', text: 'Coordenadas GPS actualizadas con tu ubicación actual.' });
      },
      (err) => {
        setGettingLocation(false);
        alert('No se pudo obtener la ubicación GPS: ' + err.message);
      },
      { enableHighAccuracy: true }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setMessage({ type: 'error', text: 'Debes iniciar sesión como Administrador de local para guardar o crear sedes.' });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const endpoint = isCreatingNew ? `${API_BASE_URL}/api/venues` : `${API_BASE_URL}/api/venues/${venue ? venue.id : ''}`;
      const method = isCreatingNew ? 'POST' : 'PUT';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          address,
          latitude: Number(latitude),
          longitude: Number(longitude),
          geofence_radius: Number(geofenceRadius)
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al guardar el local');

      setMessage({ type: 'success', text: isCreatingNew ? 'Nuevo local registrado con éxito.' : 'Configuración del local actualizada con éxito.' });
      const wasCreatingNew = isCreatingNew;
      setIsCreatingNew(false);
      if (onVenueUpdated) onVenueUpdated(data, wasCreatingNew);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (!token) {
    return (
      <div className="surface-card" style={{ padding: '2.75rem 2rem', textAlign: 'center', maxWidth: 500, margin: '2rem auto', borderRadius: '22px' }}>
        <div style={{
          width: 58, height: 58, borderRadius: '16px', background: 'var(--primary-soft)',
          color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1rem'
        }}>
          <Lock size={26} />
        </div>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          Gestión de locales
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: '1.55', marginBottom: '1.5rem' }}>
          Inicia sesión con tu cuenta para crear nuevas sedes y ajustar el mapa de geolocalización.
        </p>
        {onOpenAuth && (
          <button type="button" onClick={onOpenAuth} className="btn-primary" style={{ width: 'auto', padding: '11px 24px' }}>
            <LogIn size={16} /> Iniciar sesión o registrarse
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>

      {/* Header & Mode Switcher */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0 }}>
            {isCreatingNew ? 'Registrar nuevo local' : `Configurar ${name || 'local'}`}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '3px' }}>
            Ajusta los datos de tu negocio, su pin GPS y la geocerca anti-fraude.
          </p>
        </div>

        <div style={{
          display: 'inline-flex', gap: '4px', padding: '4px',
          background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '12px',
          boxShadow: 'var(--shadow-xs)'
        }}>
          <button
            type="button"
            onClick={() => {
              setIsCreatingNew(false);
              if (venue) {
                setName(venue.name);
                setAddress(venue.address);
                setLatitude(venue.latitude);
                setLongitude(venue.longitude);
                setGeofenceRadius(venue.geofence_radius);
              }
            }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '7px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer',
              fontSize: '0.83rem', fontWeight: 600,
              background: !isCreatingNew ? 'var(--obsidian)' : 'transparent',
              color: !isCreatingNew ? '#ffffff' : 'var(--text-muted)'
            }}
          >
            <Pencil size={14} /> Editar local
          </button>
          <button
            type="button"
            onClick={startNewVenue}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '7px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer',
              fontSize: '0.83rem', fontWeight: 600,
              background: isCreatingNew ? 'var(--emerald)' : 'transparent',
              color: isCreatingNew ? '#ffffff' : 'var(--text-muted)'
            }}
          >
            <PlusCircle size={14} /> Nuevo local
          </button>
        </div>
      </div>

      {/* Venue Selector Pills */}
      {!isCreatingNew && venues.length > 1 && (
        <div className="surface-card" style={{ padding: '0.9rem 1.2rem', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginRight: '4px' }}>
            Tus locales:
          </span>
          {venues.map((v) => {
            const isSelected = venue?.id === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => { setIsCreatingNew(false); onSelectVenue(v); }}
                className={`filter-pill ${isSelected ? 'active' : ''}`}
              >
                <Building2 size={13} /> {v.name}
              </button>
            );
          })}
        </div>
      )}

      {isCreatingNew && (
        <div style={{
          padding: '11px 15px', borderRadius: '12px',
          background: 'var(--emerald-soft)', border: '1px solid var(--emerald-border)',
          color: '#065f46', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '10px'
        }}>
          <PlusCircle size={18} color="var(--emerald)" style={{ flexShrink: 0 }} />
          <span><strong>Modo creación:</strong> el nuevo local tendrá su propio código QR y estadísticas independientes.</span>
        </div>
      )}

      {message && (
        <div style={{
          padding: '11px 14px', borderRadius: '12px',
          background: message.type === 'success' ? 'var(--emerald-soft)' : 'var(--red-soft)',
          border: `1px solid ${message.type === 'success' ? 'var(--emerald-border)' : 'var(--red-border)'}`,
          color: message.type === 'success' ? '#065f46' : 'var(--red)',
          fontSize: '0.86rem', fontWeight: 600,
          display: 'flex', alignItems: 'center', gap: '8px'
        }}>
          {message.type === 'success' ? <Check size={17} /> : <AlertTriangle size={17} />}
          <span>{message.text}</span>
        </div>
      )}

      {/* 2-Column Split: Form Left + Interactive Map Right */}
      <form onSubmit={handleSubmit} className="settings-split">

        {/* Left: Basic Info & Geofence */}
        <div className="surface-card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.1rem' }}>
            Datos del establecimiento
          </h2>

          <div style={{ marginBottom: '1rem' }}>
            <label className="input-label">Nombre del local *</label>
            <input
              type="text"
              required
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Restaurante El Poblado Sede Central"
            />
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label className="input-label">Dirección física *</label>
            <input
              type="text"
              required
              className="input-field"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Ej: Calle 10 # 42-15, Medellín"
            />
          </div>

          {/* Coordinates */}
          <div className="coords-grid" style={{ marginBottom: '1.25rem' }}>
            <div>
              <label className="input-label">Latitud</label>
              <input
                type="number"
                step="any"
                required
                className="input-field tabular-nums"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
              />
            </div>
            <div>
              <label className="input-label">Longitud</label>
              <input
                type="number"
                step="any"
                required
                className="input-field tabular-nums"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
              />
            </div>
          </div>

          {/* Geofence Slider with Plain-Language Explanation */}
          <div style={{
            marginBottom: '1.35rem',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border)',
            borderRadius: '14px',
            padding: '1rem 1.15rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px' }}>
              <label className="input-label" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={15} color="var(--emerald)" /> Radio geocerca
              </label>
              <span className="badge badge-green tabular-nums" style={{ fontSize: '0.8rem' }}>
                {geofenceRadius} m
              </span>
            </div>
            <input
              type="range"
              min="15"
              max="300"
              step="5"
              className="range-slider"
              value={geofenceRadius}
              onChange={(e) => setGeofenceRadius(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-subtle)', marginTop: '6px' }}>
              <span>15m</span>
              <span>150m</span>
              <span>300m</span>
            </div>
            <div style={{
              marginTop: '10px', fontSize: '0.8rem', fontWeight: 600, color: 'var(--emerald)',
              background: 'var(--emerald-soft)', border: '1px solid var(--emerald-border)',
              padding: '6px 10px', borderRadius: '8px', display: 'inline-block'
            }}>
              {getRadiusLabel(geofenceRadius)}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="submit" disabled={saving} className="btn-primary btn-emerald" style={{ flex: '2 1 180px', width: 'auto', padding: '12px 20px' }}>
              <Save size={17} /> {saving ? 'Guardando...' : isCreatingNew ? 'Crear nuevo local' : 'Guardar cambios'}
            </button>
            {isCreatingNew && (
              <button type="button" onClick={() => setIsCreatingNew(false)} className="btn-secondary" style={{ flex: '1 1 100px' }}>
                Cancelar
              </button>
            )}
          </div>
        </div>

        {/* Right: Interactive Map Card */}
        <div className="surface-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '0.9rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={17} color="var(--primary)" /> Ubicación en el mapa
            </h2>
            <button
              type="button"
              onClick={handleGetCurrentLocation}
              disabled={gettingLocation}
              className="btn-secondary"
              style={{ fontSize: '0.78rem', padding: '6px 12px', borderRadius: '999px' }}
            >
              <Navigation size={13} color="var(--primary)" />
              {gettingLocation ? 'Obteniendo GPS...' : 'Usar mi GPS actual'}
            </button>
          </div>

          <MapPicker
            latitude={latitude}
            longitude={longitude}
            radius={geofenceRadius}
            onChangeLocation={(newLat, newLng) => {
              setLatitude(newLat);
              setLongitude(newLng);
            }}
          />
        </div>

      </form>
    </div>
  );
}
