import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Smartphone, Copy, ExternalLink, Printer, Check, ShieldCheck, Phone, Wrench, Crown, Link2 } from 'lucide-react';
import { LocalPassLogo } from './LocalPassLogo';

export function NfcQrGenerator({ venue, venues = [], onSelectVenue, user, onOpenCheckinView }) {
  const [copied, setCopied] = useState(false);

  const isSuperAdmin = user && (user.email === 'admin@localpass.com' || user.role === 'admin' || user.role === 'superadmin');

  if (!venue) {
    return (
      <div className="surface-card" style={{ padding: '2rem', textAlign: 'center', maxWidth: 480, margin: '2rem auto' }}>
        <p style={{ color: 'var(--text-muted)' }}>Selecciona un local para ver su código QR y tarjetas de mesas.</p>
      </div>
    );
  }

  const publicUrl = `${window.location.origin}/#/checkin/${venue.slug}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="page-container">

      <div className="no-print" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '0.35rem' }}>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0 }}>
            Código QR y tarjetas NFC
          </h1>
          <span className="badge badge-green">
            <ShieldCheck size={12} /> Radio {venue.geofence_radius}m
          </span>
          {isSuperAdmin && (
            <span className="badge badge-amber">
              <Crown size={12} /> Admin
            </span>
          )}
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Imprime este código QR para tus mesas en <strong style={{ color: 'var(--text-main)' }}>{venue.name}</strong> o comparte el enlace directo.
        </p>
      </div>

      <div className="qr-split">

        {/* Left: Printable Table Tent Card */}
        <div
          className="printable-card surface-card"
          style={{
            padding: '2rem 1.75rem',
            textAlign: 'center',
            borderRadius: '22px',
            border: '2px solid var(--border-strong)',
            boxShadow: 'var(--shadow-md)',
            background: '#ffffff'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <LocalPassLogo size={30} />
          </div>

          <div style={{
            fontSize: '0.72rem', fontWeight: 700, color: 'var(--primary)',
            textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: '0.3rem'
          }}>
            Registra tu visita
          </div>

          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.35rem' }}>
            {venue.name}
          </h2>
          <p style={{ fontSize: '0.84rem', color: '#64748b', marginBottom: '1.35rem' }}>
            Escanea el QR o acerca tu celular al sticker NFC
          </p>

          <div style={{
            background: '#f8fafc',
            padding: '1.15rem',
            borderRadius: '18px',
            display: 'inline-flex',
            border: '1px solid #e2e8f0'
          }}>
            <QRCodeSVG value={publicUrl} size={196} level="H" fgColor="#0f172a" />
          </div>

          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
            marginTop: '1.25rem', padding: '6px 14px', borderRadius: '999px',
            background: '#eff6ff', color: '#1d4ed8', fontSize: '0.78rem', fontWeight: 600
          }}>
            <Smartphone size={14} /> Check-in rápido y seguro
          </div>
        </div>

        {/* Right: Controls & NFC Info */}
        <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>

          {/* Venue Selector + Share Controls */}
          <div className="surface-card" style={{ padding: '1.5rem' }}>
            {venues && venues.length > 0 && (
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="input-label" htmlFor="qr-venue-select">
                  Selecciona el local
                </label>
                <select
                  id="qr-venue-select"
                  value={venue.id}
                  onChange={(e) => {
                    const selected = venues.find(v => v.id === Number(e.target.value));
                    if (selected && onSelectVenue) onSelectVenue(selected);
                  }}
                  className="input-field"
                  style={{ fontWeight: 600, background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
                >
                  {venues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}{v.address ? ` — ${v.address}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <label className="input-label" htmlFor="qr-public-url" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Link2 size={14} color="var(--primary)" /> Enlace directo del local
            </label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '1.15rem', flexWrap: 'wrap' }}>
              <input
                id="qr-public-url"
                type="text"
                readOnly
                value={publicUrl}
                className="input-field"
                style={{ flex: '1 1 200px', fontSize: '0.84rem', background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
              />
              <button
                type="button"
                onClick={handleCopy}
                className="btn-secondary"
                style={{
                  whiteSpace: 'nowrap',
                  color: copied ? 'var(--emerald)' : undefined,
                  borderColor: copied ? 'var(--emerald-border)' : undefined,
                  background: copied ? 'var(--emerald-soft)' : undefined
                }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copiado' : 'Copiar'}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px' }}>
              <button type="button" onClick={handlePrint} className="btn-secondary" style={{ padding: '11px 16px' }}>
                <Printer size={16} /> Imprimir tarjeta QR
              </button>
              <button type="button" onClick={onOpenCheckinView} className="btn-primary" style={{ padding: '11px 16px' }}>
                <ExternalLink size={16} /> Probar vista cliente
              </button>
            </div>
          </div>

          {/* NFC Ordering Info for Owners */}
          {!isSuperAdmin && (
            <div
              className="surface-card"
              style={{
                padding: '1.4rem 1.5rem',
                background: 'var(--emerald-soft)',
                borderColor: 'var(--emerald-border)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '12px', background: '#d1fae5',
                  color: 'var(--emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <Smartphone size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.02rem', fontWeight: 700, color: '#065f46', marginBottom: '0.35rem' }}>
                    ¿Quieres stickers NFC físicos para tus mesas?
                  </h3>
                  <p style={{ color: '#047857', fontSize: '0.86rem', lineHeight: '1.5', marginBottom: '1rem' }}>
                    Te enviamos las etiquetas NFC programadas y listas para pegar en cada mesa o mostrador.
                  </p>
                  <a
                    href={`https://wa.me/573183763021?text=Hola,%20quisiera%20solicitar%20etiquetas%20NFC%20f%C3%ADsicas%20para%20mi%20local%20${encodeURIComponent(venue.name)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary btn-whatsapp"
                    style={{ width: 'auto', padding: '9px 18px', fontSize: '0.85rem' }}
                  >
                    <Phone size={15} /> Solicitar por WhatsApp (318 376 3021)
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Admin Tag Burner Payload */}
          {isSuperAdmin && (
            <div className="surface-card" style={{ padding: '1.4rem 1.5rem', borderColor: '#bfdbfe', background: 'var(--primary-soft)' }}>
              <h4 style={{ fontSize: '0.96rem', fontWeight: 700, color: '#1e40af', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '7px' }}>
                <Wrench size={16} /> Payload para chips NFC (NTAG215/216)
              </h4>
              <p style={{ fontSize: '0.82rem', color: '#1d4ed8', marginBottom: '0.75rem' }}>
                Copia esta URL en NFC Tools para grabar la etiqueta de este local:
              </p>
              <div style={{
                background: '#ffffff',
                border: '1px solid #bfdbfe',
                padding: '10px 14px',
                borderRadius: '10px',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: '0.82rem',
                color: '#0f172a',
                wordBreak: 'break-all'
              }}>
                {publicUrl}
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
