import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Smartphone, Copy, ExternalLink, Printer, Check, ShieldCheck,
  Phone, Wrench, Crown, Link2, Sun, Moon, CheckCircle2
} from 'lucide-react';
import { LocalPassLogo } from './LocalPassLogo';

export function NfcQrGenerator({ venue, venues = [], onSelectVenue, user, onOpenCheckinView }) {
  const [copied, setCopied] = useState(false);
  const [cardTheme, setCardTheme] = useState('light'); // 'light' | 'dark'

  const isSuperAdmin = user && (user.email === 'admin@localpass.com' || user.role === 'admin' || user.role === 'superadmin');

  if (!venue) {
    return (
      <div className="surface-card" style={{ padding: '2rem', textAlign: 'center', maxWidth: 480, margin: '2rem auto' }}>
        <p style={{ color: 'var(--text-muted)' }}>Selecciona un local para ver su código QR y tarjetas de mesas.</p>
      </div>
    );
  }

  const publicUrl = `${window.location.origin}/#/checkin/${venue.slug}`;
  const isDarkCard = cardTheme === 'dark';

  const handleCopy = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2600);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="page-container">

      <div className="no-print" style={{ marginBottom: '1.25rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '0.35rem' }}>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0 }}>
              Estudio QR y tarjetas NFC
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
            Personaliza el estilo de tu tarjeta imprimible para <strong style={{ color: 'var(--text-main)' }}>{venue.name}</strong>.
          </p>
        </div>

        {/* Printable Theme Toggle */}
        <div style={{
          display: 'inline-flex', gap: '4px', padding: '4px',
          background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '12px',
          boxShadow: 'var(--shadow-xs)'
        }}>
          <button
            type="button"
            onClick={() => setCardTheme('light')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '6px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer',
              fontSize: '0.8rem', fontWeight: 600,
              background: !isDarkCard ? 'var(--obsidian)' : 'transparent',
              color: !isDarkCard ? '#ffffff' : 'var(--text-muted)'
            }}
          >
            <Sun size={14} /> Claro
          </button>
          <button
            type="button"
            onClick={() => setCardTheme('dark')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '6px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer',
              fontSize: '0.8rem', fontWeight: 600,
              background: isDarkCard ? 'var(--obsidian)' : 'transparent',
              color: isDarkCard ? '#ffffff' : 'var(--text-muted)'
            }}
          >
            <Moon size={14} /> Elegante oscuro
          </button>
        </div>
      </div>

      <div className="qr-split">

        {/* Left: Printable Dual-Theme Table Tent Card */}
        <div
          className={`printable-card ${isDarkCard ? 'qr-card-dark' : 'qr-card-light'}`}
          style={{
            padding: '2.25rem 1.75rem',
            textAlign: 'center',
            borderRadius: '24px',
            boxShadow: 'var(--shadow-lg)',
            transition: 'all 0.25s ease'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.1rem' }}>
            <LocalPassLogo size={30} variant={isDarkCard ? 'light' : 'default'} />
          </div>

          <div style={{
            fontSize: '0.72rem', fontWeight: 700,
            color: isDarkCard ? '#6ee7b7' : 'var(--primary)',
            textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.3rem'
          }}>
            Registra tu visita
          </div>

          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: isDarkCard ? '#ffffff' : '#0b1221', marginBottom: '0.35rem' }}>
            {venue.name}
          </h2>
          <p style={{ fontSize: '0.84rem', color: isDarkCard ? '#cbd5e1' : '#64748b', marginBottom: '1.4rem' }}>
            Escanea el QR o acerca tu celular al sticker NFC
          </p>

          <div style={{
            background: '#ffffff',
            padding: '1.1rem',
            borderRadius: '18px',
            display: 'inline-flex',
            border: isDarkCard ? '3px solid rgba(255,255,255,0.2)' : '1px solid #e2e8f0',
            boxShadow: isDarkCard ? '0 12px 30px rgba(0,0,0,0.4)' : 'none'
          }}>
            <QRCodeSVG value={publicUrl} size={196} level="H" fgColor="#0b1221" />
          </div>

          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
            marginTop: '1.35rem', padding: '7px 15px', borderRadius: '999px',
            background: isDarkCard ? 'rgba(110,231,183,0.16)' : '#ecfdf5',
            color: isDarkCard ? '#6ee7b7' : '#059669',
            fontSize: '0.78rem', fontWeight: 700
          }}>
            <Smartphone size={14} /> Check-in rápido y seguro
          </div>
        </div>

        {/* Right: Controls, Placement Steps & NFC Info */}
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
                <Printer size={16} /> Imprimir tarjeta
              </button>
              <button type="button" onClick={onOpenCheckinView} className="btn-primary" style={{ padding: '11px 16px' }}>
                <ExternalLink size={16} /> Probar vista cliente
              </button>
            </div>
          </div>

          {/* Quick 3-Step Placement Guide */}
          <div className="surface-card" style={{ padding: '1.25rem 1.4rem' }}>
            <h3 style={{ fontSize: '0.94rem', fontWeight: 700, marginBottom: '0.85rem' }}>
              Cómo ponerlo a funcionar
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {[
                'Elige el estilo claro u oscuro y haz clic en Imprimir tarjeta.',
                'Colócala en mesas, caja o mostrador donde el cliente la vea fácil.',
                'Cada visita validada aparecerá al instante en tu panel Inicio.'
              ].map((step, i) => (
                <div key={step} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{
                    width: 24, height: 24, borderRadius: '50%',
                    background: 'var(--primary-soft)', color: 'var(--primary)',
                    fontSize: '0.75rem', fontWeight: 800,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                  }}>
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </div>
              ))}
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
                  width: 42, height: 42, borderRadius: '12px', background: '#d1fae5',
                  color: 'var(--emerald)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <Smartphone size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#065f46', marginBottom: '0.3rem' }}>
                    ¿Quieres stickers NFC físicos para tus mesas?
                  </h3>
                  <p style={{ color: '#047857', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '0.9rem' }}>
                    Te enviamos las etiquetas NFC programadas y listas para pegar en cada mesa o mostrador.
                  </p>
                  <a
                    href={`https://wa.me/573183763021?text=Hola,%20quisiera%20solicitar%20etiquetas%20NFC%20f%C3%ADsicas%20para%20mi%20local%20${encodeURIComponent(venue.name)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary btn-whatsapp"
                    style={{ width: 'auto', padding: '9px 18px', fontSize: '0.84rem' }}
                  >
                    <Phone size={15} /> Solicitar por WhatsApp (318 376 3021)
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Admin Tag Burner Payload */}
          {isSuperAdmin && (
            <div className="surface-card" style={{ padding: '1.4rem 1.5rem', borderColor: 'var(--emerald-border)', background: 'var(--emerald-soft)' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#065f46', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '7px' }}>
                <Wrench size={16} /> Payload para chips NFC (NTAG215/216)
              </h4>
              <p style={{ fontSize: '0.82rem', color: '#047857', marginBottom: '0.7rem' }}>
                Copia esta URL en NFC Tools para grabar la etiqueta de este local:
              </p>
              <div style={{
                background: '#ffffff',
                border: '1px solid var(--emerald-border)',
                padding: '10px 14px',
                borderRadius: '10px',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: '0.82rem',
                color: '#0b1221',
                wordBreak: 'break-all'
              }}>
                {publicUrl}
              </div>
            </div>
          )}

        </div>
      </div>

      {copied && (
        <div className="toast-banner no-print">
          <CheckCircle2 size={16} color="#34d399" /> Enlace copiado al portapapeles
        </div>
      )}

    </div>
  );
}
