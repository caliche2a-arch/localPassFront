import React, { useState, useEffect } from 'react';
import { Navigation, Save, Check, AlertTriangle, PlusCircle, Building2, Lock, LogIn, MapPin, ShieldCheck, Pencil } from 'lucide-react';
import { MapPicker } from './MapPicker';
import { API_BASE_URL } from '../config';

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
    if (initialIsCreatingNew) {
      startNewVenue();
    }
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
      <div className="surface-card" style={{ padding: '2.75rem 2rem', textAlign: 'center', maxWidth: 500, margin: '2rem auto', borderRadius: '20px' }}>
        <div style={{
          width: 56, height: 56, borderRadius: '16px', background: 'var(--primary-soft)',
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
    <div style={{ maxWidth: '820px', margin: '0 auto', width: '100%' }}>

      {/* Mode Switcher Segmented Control */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '6px',
          background: 'var(--bg-subtle)',
          border: '1px solid var(--border)',
          padding: '5px',
          borderRadius: '14px',
          marginBottom: '1.15rem'
        }}
      >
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
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
            padding: '10px 14px', borderRadius: '10px', border: 'none',
            fontFamily: 'var(--font-body)', fontSize: '0.88rem', fontWeight: 600,
            cursor: 'pointer', transition: 'all 0.16s ease',
            background: !isCreatingNew ? 'var(--bg-surface)' : 'transparent',
            color: !isCreatingNew ? 'var(--primary)' : 'var(--text-muted)',
            boxShadow: !isCreatingNew ? 'var(--shadow-sm)' : 'none'
          }}
        >
          <Pencil size={15} /> Editar local
        </button>

        <button
          type="button"
          onClick={startNewVenue}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
            padding: '10px 14px', borderRadius: '10px', border: 'none',
            fontFamily: 'var(--font-body)', fontSize: '0.88rem', fontWeight: 600,
            cursor: 'pointer', transition: 'all 0.16s ease',
            background: isCreatingNew ? 'var(--bg-surface)' : 'transparent',
            color: isCreatingNew ? 'var(--emerald)' : 'var(--text-muted)',
            boxShadow: isCreatingNew ? 'var(--shadow-sm)' : 'none'
          }}
        >
          <PlusCircle size={15} /> Nuevo local
        </button>
      </div>

      {/* Venue Selector Pills */}
      {!isCreatingNew && venues.length > 1 && (
        <div className="surface-card" style={{ padding: '1rem 1.25rem', marginBottom: '1.15rem' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
            Elige el local que deseas editar
          </span>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {venues.map((v) => {
              const isSelected = venue?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => { setIsCreatingNew(false); onSelectVenue(v); }}
                  className="btn-secondary"
                  style={{
                    padding: '6px 13px', fontSize: '0.82rem', borderRadius: '999px',
                    background: isSelected ? 'var(--primary-soft)' : 'var(--bg-surface)',
                    color: isSelected ? 'var(--primary)' : 'var(--text-secondary)',
                    borderColor: isSelected ? '#93c5fd' : 'var(--border-strong)'
                  }}
                >
                  <Building2 size={14} /> {v.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* New Venue Banner */}
      {isCreatingNew && (
        <div style={{
          padding: '12px 15px',
          borderRadius: '12px',
          marginBottom: '1.15rem',
          background: 'var(--emerald-soft)',
          border: '1px solid var(--emerald-border)',
          color: '#065f46',
          fontSize: '0.86rem',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <PlusCircle size={19} color="var(--emerald)" style={{ flexShrink: 0 }} />
          <span>
            <strong>Creando un local nuevo.</strong> Tendrá su propio código QR y estadísticas independientes.
          </span>
        </div>
      )}

      {/* Form Card */}
      <div className="surface-card" style={{ padding: '1.75rem' }}>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.25rem' }}>
          {isCreatingNew ? 'Registrar nuevo local' : `Configurar ${name || 'local'}`}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
          Define los datos básicos, ubica tu negocio en el mapa y elige el radio de validación GPS.
        </p>

        {message && (
          <div style={{
            padding: '11px 14px',
            borderRadius: '11px',
            marginBottom: '1.25rem',
            background: message.type === 'success' ? 'var(--emerald-soft)' : 'var(--red-soft)',
            border: `1px solid ${message.type === 'success' ? 'var(--emerald-border)' : 'var(--red-border)'}`,
            color: message.type === 'success' ? '#065f46' : 'var(--red)',
            fontSize: '0.86rem',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            {message.type === 'success' ? <Check size={17} /> : <AlertTriangle size={17} />}
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>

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

          <div style={{ marginBottom: '1.35rem' }}>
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

          {/* Interactive Map Picker */}
          <div style={{ marginBottom: '1.35rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <label className="input-label" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <MapPin size={14} color="var(--primary)" /> Ubicación exacta en el mapa
              </label>
              <button
                type="button"
                onClick={handleGetCurrentLocation}
                disabled={gettingLocation}
                className="btn-secondary"
                style={{ fontSize: '0.78rem', padding: '5px 11px' }}
              >
                <Navigation size={13} color="var(--primary)" />
                {gettingLocation ? 'Obteniendo GPS...' : 'Usar mi ubicación actual'}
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

          {/* Coordinates */}
          <div className="coords-grid" style={{ marginBottom: '1.35rem' }}>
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

          {/* Geofence Radius Slider */}
          <div style={{
            marginBottom: '1.75rem',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border)',
            borderRadius: '14px',
            padding: '1rem 1.15rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px' }}>
              <label className="input-label" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ShieldCheck size={15} color="var(--emerald)" /> Radio de geocerca anti-fraude
              </label>
              <span className="badge badge-green tabular-nums" style={{ fontSize: '0.8rem', padding: '4px 10px' }}>
                {geofenceRadius} metros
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
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px' }}>
              Los clientes deben estar a menos de <strong style={{ color: 'var(--text-main)' }}>{geofenceRadius} metros</strong> del local para registrar su visita.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="submit" disabled={saving} className="btn-primary" style={{ flex: '2 1 200px', width: 'auto', padding: '12px 22px' }}>
              <Save size={17} /> {saving ? 'Guardando...' : isCreatingNew ? 'Crear nuevo local' : 'Guardar cambios'}
            </button>
            {isCreatingNew && (
              <button type="button" onClick={() => setIsCreatingNew(false)} className="btn-secondary" style={{ flex: '1 1 110px' }}>
                Cancelar
              </button>
            )}
          </div>

        </form>
      </div>

    </div>
  );
}
