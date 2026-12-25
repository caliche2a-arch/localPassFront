import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Search, MapPin } from 'lucide-react';

const MAP_STYLES = {
  osm: {
    name: 'Estándar',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; Colaboradores del mapa'
  },
  voyager: {
    name: 'Callejero',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; Datos cartográficos'
  }
};

const customBrandIcon = L.divIcon({
  className: 'custom-leaflet-marker',
  html: `
    <div style="
      position: relative;
      width: 38px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      transform: translate(-50%, -100%);
    ">
      <div style="
        position: absolute;
        width: 38px;
        height: 38px;
        border-radius: 50%;
        background: rgba(16, 185, 129, 0.28);
        animation: radar-pulse 2.2s infinite ease-in-out;
      "></div>
      <div style="
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: linear-gradient(135deg, #047857, #10b981);
        border: 3px solid #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 14px rgba(15, 23, 42, 0.35);
      ">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
          <circle cx="12" cy="10" r="3"></circle>
        </svg>
      </div>
    </div>
  `,
  iconSize: [38, 38],
  iconAnchor: [19, 38]
});

export function MapPicker({ latitude, longitude, radius, onChangeLocation }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markerRef = useRef(null);
  const circleRef = useRef(null);

  const [mapStyleKey, setMapStyleKey] = useState('osm');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const initialLat = Number(latitude) || 6.2442;
    const initialLng = Number(longitude) || -75.5812;

    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [initialLat, initialLng],
        zoom: 15,
        zoomControl: true
      });

      const styleConfig = MAP_STYLES[mapStyleKey];
      const tileLayer = L.tileLayer(styleConfig.url, {
        attribution: styleConfig.attribution,
        maxZoom: 19
      }).addTo(map);

      const marker = L.marker([initialLat, initialLng], {
        icon: customBrandIcon,
        draggable: true
      }).addTo(map);

      marker.bindPopup(`
        <div style="font-family: Inter, sans-serif; text-align: center; color: #0f172a; padding: 2px;">
          <strong style="color: #059669; font-size: 0.9rem;">Ubicación del local</strong><br>
          <span style="font-size: 0.78rem; color: #64748b;">Arrastra el pin o haz clic en el mapa</span>
        </div>
      `).openPopup();

      const circle = L.circle([initialLat, initialLng], {
        color: '#059669',
        fillColor: '#10b981',
        fillOpacity: 0.16,
        weight: 2,
        dashArray: '6, 6',
        radius: Number(radius) || 50
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        circle.setLatLng(pos);
        onChangeLocation(pos.lat, pos.lng);
      });

      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        circle.setLatLng([lat, lng]);
        onChangeLocation(lat, lng);
      });

      setTimeout(() => {
        map.invalidateSize();
      }, 300);

      mapRef.current = map;
      tileLayerRef.current = tileLayer;
      markerRef.current = marker;
      circleRef.current = circle;
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !tileLayerRef.current) return;
    const styleConfig = MAP_STYLES[mapStyleKey];
    tileLayerRef.current.setUrl(styleConfig.url);
  }, [mapStyleKey]);

  useEffect(() => {
    if (!mapRef.current || !markerRef.current || !circleRef.current) return;

    const lat = Number(latitude) || 6.2442;
    const lng = Number(longitude) || -75.5812;
    const rad = Number(radius) || 50;

    const currentMarkerLatLng = markerRef.current.getLatLng();
    if (Math.abs(currentMarkerLatLng.lat - lat) > 0.00001 || Math.abs(currentMarkerLatLng.lng - lng) > 0.00001) {
      markerRef.current.setLatLng([lat, lng]);
      mapRef.current.setView([lat, lng], mapRef.current.getZoom());
    }

    circleRef.current.setLatLng([lat, lng]);
    circleRef.current.setRadius(rad);
  }, [latitude, longitude, radius]);

  const handleSearchAddress = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchResults([]);

    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=5`);
      const data = await res.json();
      setSearchResults(data);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const selectSearchResult = (item) => {
    const lat = parseFloat(item.lat);
    const lng = parseFloat(item.lon);

    if (mapRef.current && markerRef.current && circleRef.current) {
      mapRef.current.setView([lat, lng], 17);
      markerRef.current.setLatLng([lat, lng]);
      circleRef.current.setLatLng([lat, lng]);
      onChangeLocation(lat, lng);
    }

    setSearchResults([]);
    setSearchQuery(item.display_name.split(',')[0]);
  };

  return (
    <div style={{ width: '100%' }}>

      {/* Style Toggle */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
        <div style={{
          display: 'inline-flex', gap: '3px', padding: '3px',
          background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: '10px'
        }}>
          {Object.keys(MAP_STYLES).map((key) => {
            const active = mapStyleKey === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setMapStyleKey(key)}
                style={{
                  padding: '4px 11px',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  borderRadius: '7px',
                  border: 'none',
                  cursor: 'pointer',
                  background: active ? 'var(--bg-surface)' : 'transparent',
                  color: active ? 'var(--primary)' : 'var(--text-muted)',
                  boxShadow: active ? 'var(--shadow-xs)' : 'none',
                  transition: 'all 0.15s ease'
                }}
              >
                {MAP_STYLES[key].name}
              </button>
            );
          })}
        </div>

        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          Geocerca: <strong style={{ color: 'var(--primary)' }}>{radius}m</strong>
        </span>
      </div>

      {/* Search Address */}
      <div style={{ position: 'relative', marginBottom: '10px' }}>
        <form onSubmit={handleSearchAddress} style={{ display: 'flex', gap: '8px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={15} color="var(--text-subtle)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Buscar dirección, barrio o ciudad..."
              className="input-field"
              style={{ paddingLeft: '36px' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-secondary" disabled={isSearching} style={{ whiteSpace: 'nowrap', padding: '0 16px' }}>
            {isSearching ? 'Buscando...' : 'Buscar'}
          </button>
        </form>

        {searchResults.length > 0 && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 1000,
            marginTop: '4px',
            maxHeight: '220px',
            overflowY: 'auto',
            background: '#ffffff',
            border: '1px solid var(--border-strong)',
            borderRadius: '12px',
            boxShadow: 'var(--shadow-lg)'
          }}>
            {searchResults.map((item, idx) => (
              <div
                key={idx}
                onClick={() => selectSearchResult(item)}
                style={{
                  padding: '10px 14px',
                  fontSize: '0.84rem',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  borderBottom: idx < searchResults.length - 1 ? '1px solid var(--border)' : 'none',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  transition: 'background 0.15s ease'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--primary-soft)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <MapPin size={15} color="var(--primary)" style={{ marginTop: '2px', flexShrink: 0 }} />
                <span>{item.display_name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Map Container */}
      <div
        ref={mapContainerRef}
        style={{
          width: '100%',
          height: '330px',
          borderRadius: '14px',
          border: '1px solid var(--border-strong)',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-sm)',
          zIndex: 1
        }}
      />
      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px' }}>
        Haz clic en el mapa o arrastra el marcador azul para fijar la entrada exacta de tu local.
      </p>
    </div>
  );
}
