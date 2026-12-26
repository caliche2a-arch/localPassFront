import React, { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Smartphone, Copy, ExternalLink, Printer, Check, ShieldCheck,
  Phone, Wrench, Crown, Link2, Sun, Moon, CheckCircle2,
  Download, LayoutGrid, Square, QrCode as QrIcon, MapPin
} from 'lucide-react';
import { LocalPassLogo } from './LocalPassLogo';

// Helper to draw the unified emerald LocalPass mark directly on Canvas (crisp at any DPI)
function drawLocalPassMark(ctx, x, y, size) {
  const s = size / 40;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  const grad = ctx.createLinearGradient(2, 2, 38, 38);
  grad.addColorStop(0, '#047857');
  grad.addColorStop(0.55, '#059669');
  grad.addColorStop(1, '#10b981');

  // Rounded squircle
  const r = 11;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(40 - r, 0);
  ctx.quadraticCurveTo(40, 0, 40, r);
  ctx.lineTo(40, 40 - r);
  ctx.quadraticCurveTo(40, 40, 40 - r, 40);
  ctx.lineTo(r, 40);
  ctx.quadraticCurveTo(0, 40, 0, 40 - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Inner highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Location pin
  ctx.beginPath();
  ctx.moveTo(20, 8.5);
  ctx.bezierCurveTo(14.75, 8.5, 10.5, 12.66, 10.5, 17.8);
  ctx.bezierCurveTo(10.5, 23.62, 16.92, 29.74, 19.16, 31.66);
  ctx.quadraticCurveTo(20, 32.3, 20.84, 31.66);
  ctx.bezierCurveTo(23.08, 29.74, 29.5, 23.62, 29.5, 17.8);
  ctx.bezierCurveTo(29.5, 12.66, 25.25, 8.5, 20, 8.5);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.3;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Dot + NFC waves
  ctx.beginPath();
  ctx.arc(15.8, 18, 1.55, 0, Math.PI * 2);
  ctx.fillStyle = '#d1fae5';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(18.65, 15.05);
  ctx.quadraticCurveTo(20.6, 18, 18.65, 20.95);
  ctx.strokeStyle = '#d1fae5';
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(21.85, 13.05);
  ctx.quadraticCurveTo(25.1, 18, 21.85, 22.95);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.1;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.restore();
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapTextLines(ctx, text, maxWidth) {
  const words = String(text || '').trim().split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function svgToImage(svgElement) {
  return new Promise((resolve, reject) => {
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgElement);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function PrintableCardFace({ venue, publicUrl, cardTheme, subtitle, showAddress, printMode, qrRef, compact = false }) {
  const isDark = cardTheme === 'dark';
  const qrSize = compact ? 150 : printMode === 'qr-only' ? 230 : 204;

  if (printMode === 'qr-only') {
    return (
      <div
        className="qr-card-light"
        style={{
          padding: compact ? '1.1rem' : '2rem 1.75rem',
          textAlign: 'center',
          borderRadius: compact ? '14px' : '24px',
          background: '#ffffff',
          border: '2px solid #cbd5e1'
        }}
      >
        <h2 style={{ fontSize: compact ? '1.05rem' : '1.35rem', fontWeight: 800, color: '#0b1221', marginBottom: '0.85rem' }}>
          {venue.name}
        </h2>
        <div style={{ background: '#ffffff', padding: '0.75rem', borderRadius: '14px', display: 'inline-flex', border: '1px solid #e2e8f0' }}>
          <QRCodeSVG ref={qrRef} value={publicUrl} size={qrSize} level="H" fgColor="#0b1221" />
        </div>
        <div style={{ fontSize: compact ? '0.68rem' : '0.76rem', color: '#059669', fontWeight: 700, marginTop: '0.75rem' }}>
          Escanea para registrar tu visita
        </div>
      </div>
    );
  }

  return (
    <div
      className={isDark ? 'qr-card-dark' : 'qr-card-light'}
      style={{
        padding: compact ? '1.25rem 1rem' : '2.25rem 1.75rem',
        textAlign: 'center',
        borderRadius: compact ? '16px' : '24px',
        boxShadow: compact ? 'none' : 'var(--shadow-lg)',
        transition: 'all 0.25s ease',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: compact ? '0.6rem' : '1.05rem' }}>
        <LocalPassLogo size={compact ? 22 : 30} variant={isDark ? 'light' : 'default'} />
      </div>

      <div style={{
        fontSize: compact ? '0.62rem' : '0.72rem', fontWeight: 700,
        color: isDark ? '#6ee7b7' : 'var(--primary)',
        textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.25rem'
      }}>
        Registra tu visita
      </div>

      <h2 style={{
        fontSize: compact ? '1.08rem' : '1.45rem',
        fontWeight: 800,
        color: isDark ? '#ffffff' : '#0b1221',
        marginBottom: '0.25rem',
        lineHeight: 1.18
      }}>
        {venue.name}
      </h2>

      {showAddress && venue.address && (
        <p style={{
          fontSize: compact ? '0.66rem' : '0.76rem',
          color: isDark ? '#94a3b8' : '#64748b',
          marginBottom: compact ? '0.35rem' : '0.5rem',
          display: 'inline-flex', alignItems: 'center', gap: '4px'
        }}>
          <MapPin size={compact ? 10 : 12} /> {venue.address}
        </p>
      )}

      <p style={{
        fontSize: compact ? '0.72rem' : '0.84rem',
        color: isDark ? '#cbd5e1' : '#64748b',
        marginBottom: compact ? '0.75rem' : '1.25rem',
        maxWidth: '280px'
      }}>
        {subtitle}
      </p>

      <div style={{
        background: '#ffffff',
        padding: compact ? '0.65rem' : '1rem',
        borderRadius: compact ? '12px' : '18px',
        display: 'inline-flex',
        border: isDark ? '3px solid rgba(255,255,255,0.2)' : '1px solid #e2e8f0',
        boxShadow: isDark && !compact ? '0 12px 30px rgba(0,0,0,0.4)' : 'none'
      }}>
        <QRCodeSVG ref={qrRef} value={publicUrl} size={qrSize} level="H" fgColor="#0b1221" />
      </div>

      <div style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
        marginTop: compact ? '0.75rem' : '1.25rem',
        padding: compact ? '4px 10px' : '7px 15px',
        borderRadius: '999px',
        background: isDark ? 'rgba(110,231,183,0.16)' : '#ecfdf5',
        color: isDark ? '#6ee7b7' : '#059669',
        fontSize: compact ? '0.66rem' : '0.78rem',
        fontWeight: 700
      }}>
        <Smartphone size={compact ? 11 : 14} /> Check-in rápido y seguro
      </div>
    </div>
  );
}

export function NfcQrGenerator({ venue, venues = [], onSelectVenue, user, onOpenCheckinView }) {
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);
  const [cardTheme, setCardTheme] = useState('light'); // 'light' | 'dark'
  const [printMode, setPrintMode] = useState('single'); // 'single' | 'grid4' | 'qr-only'
  const [subtitle, setSubtitle] = useState('Escanea el QR o acerca tu celular al sticker NFC');
  const [showAddress, setShowAddress] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const qrSvgRef = useRef(null);

  const isSuperAdmin = user && (user.email === 'admin@localpass.com' || user.role === 'admin' || user.role === 'superadmin');

  const showFeedback = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  if (!venue) {
    return (
      <div className="surface-card" style={{ padding: '2rem', textAlign: 'center', maxWidth: 480, margin: '2rem auto' }}>
        <p style={{ color: 'var(--text-muted)' }}>Selecciona un local para ver su código QR y tarjetas de mesas.</p>
      </div>
    );
  }

  const publicUrl = `${window.location.origin}/#/checkin/${venue.slug}`;
  const isDarkCard = cardTheme === 'dark';
  const safeFileSlug = (venue.slug || venue.name || 'localpass').replace(/[^a-z0-9-_]+/gi, '-').toLowerCase();

  const handleCopy = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    showFeedback('Enlace copiado al portapapeles');
    setTimeout(() => setCopied(false), 2400);
  };

  const handlePrint = () => {
    window.print();
  };

  // Download high-resolution Card PNG (1200x1600)
  const handleDownloadCardPng = async () => {
    if (!qrSvgRef.current) return;
    setDownloading(true);
    try {
      const qrImg = await svgToImage(qrSvgRef.current);
      const canvas = document.createElement('canvas');
      const W = 1200;
      const H = 1600;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');

      // Card background
      if (isDarkCard) {
        ctx.fillStyle = '#0b1221';
        ctx.fillRect(0, 0, W, H);
        const g1 = ctx.createRadialGradient(W * 0.85, H * 0.14, 40, W * 0.85, H * 0.14, 560);
        g1.addColorStop(0, 'rgba(16, 185, 129, 0.30)');
        g1.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, W, H);

        const g2 = ctx.createRadialGradient(W * 0.14, H * 0.88, 40, W * 0.14, H * 0.88, 560);
        g2.addColorStop(0, 'rgba(5, 150, 105, 0.25)');
        g2.addColorStop(1, 'rgba(5, 150, 105, 0)');
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, W, H);
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
        drawRoundedRect(ctx, 26, 26, W - 52, H - 52, 46);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 6;
        ctx.stroke();
      }

      // Draw Brand Logo centered
      const logoSize = 92;
      ctx.font = '800 54px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
      const localW = ctx.measureText('Local').width;
      const passW = ctx.measureText('Pass').width;
      const totalLogoW = logoSize + 24 + localW + passW;
      const logoStartX = (W - totalLogoW) / 2;
      drawLocalPassMark(ctx, logoStartX, 118, logoSize);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = isDarkCard ? '#ffffff' : '#0b1221';
      ctx.fillText('Local', logoStartX + logoSize + 24, 166);
      ctx.fillStyle = isDarkCard ? '#6ee7b7' : '#059669';
      ctx.fillText('Pass', logoStartX + logoSize + 24 + localW, 166);

      // Eyebrow
      ctx.textAlign = 'center';
      ctx.font = '700 28px Inter, system-ui, sans-serif';
      ctx.fillStyle = isDarkCard ? '#6ee7b7' : '#059669';
      ctx.fillText('REGISTRA TU VISITA', W / 2, 290);

      // Venue Name (wrapped safely)
      ctx.font = '800 66px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
      ctx.fillStyle = isDarkCard ? '#ffffff' : '#0b1221';
      const nameLines = wrapTextLines(ctx, venue.name, W - 180).slice(0, 2);
      let cursorY = 365;
      for (const line of nameLines) {
        ctx.fillText(line, W / 2, cursorY);
        cursorY += 76;
      }

      // Optional Address
      if (showAddress && venue.address) {
        ctx.font = '500 30px Inter, system-ui, sans-serif';
        ctx.fillStyle = isDarkCard ? '#94a3b8' : '#64748b';
        const addrLines = wrapTextLines(ctx, venue.address, W - 220).slice(0, 2);
        for (const line of addrLines) {
          ctx.fillText(line, W / 2, cursorY + 4);
          cursorY += 40;
        }
      }

      // Subtitle
      ctx.font = '500 34px Inter, system-ui, sans-serif';
      ctx.fillStyle = isDarkCard ? '#cbd5e1' : '#475569';
      const subLines = wrapTextLines(ctx, subtitle || 'Escanea el código QR', W - 220).slice(0, 2);
      cursorY += 18;
      for (const line of subLines) {
        ctx.fillText(line, W / 2, cursorY);
        cursorY += 44;
      }

      // White QR container box
      const qrBoxSize = 620;
      const qrBoxX = (W - qrBoxSize) / 2;
      const qrBoxY = Math.max(cursorY + 30, 560);
      drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 42);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = isDarkCard ? 'rgba(255,255,255,0.22)' : '#e2e8f0';
      ctx.lineWidth = isDarkCard ? 8 : 4;
      ctx.stroke();

      const pad = 48;
      ctx.drawImage(qrImg, qrBoxX + pad, qrBoxY + pad, qrBoxSize - pad * 2, qrBoxSize - pad * 2);

      // Footer pill
      const pillW = 540;
      const pillH = 78;
      const pillX = (W - pillW) / 2;
      const pillY = qrBoxY + qrBoxSize + 68;
      drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 39);
      ctx.fillStyle = isDarkCard ? 'rgba(110, 231, 183, 0.16)' : '#ecfdf5';
      ctx.fill();
      ctx.font = '700 30px Inter, system-ui, sans-serif';
      ctx.fillStyle = isDarkCard ? '#6ee7b7' : '#059669';
      ctx.fillText('Check-in rápido y seguro', W / 2, pillY + pillH / 2 + 1);

      // URL footer text
      ctx.font = '500 22px Inter, system-ui, sans-serif';
      ctx.fillStyle = isDarkCard ? 'rgba(203,213,225,0.65)' : '#94a3b8';
      ctx.fillText(publicUrl.replace(/^https?:\/\//, ''), W / 2, H - 72);

      const link = document.createElement('a');
      link.download = `localpass-tarjeta-${safeFileSlug}-${cardTheme}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showFeedback('Tarjeta PNG descargada en alta resolución');
    } catch (err) {
      alert('No se pudo generar la imagen: ' + err.message);
    } finally {
      setDownloading(false);
    }
  };

  // Download crisp standalone QR PNG (1024x1024)
  const handleDownloadQrOnly = async () => {
    if (!qrSvgRef.current) return;
    setDownloading(true);
    try {
      const qrImg = await svgToImage(qrSvgRef.current);
      const canvas = document.createElement('canvas');
      const S = 1024;
      canvas.width = S;
      canvas.height = S;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, S, S);
      const pad = 76;
      ctx.drawImage(qrImg, pad, pad, S - pad * 2, S - pad * 2);

      const link = document.createElement('a');
      link.download = `localpass-qr-${safeFileSlug}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showFeedback('Código QR PNG descargado');
    } catch (err) {
      alert('No se pudo descargar el QR: ' + err.message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="page-container">

      {/* Header + Quick Print/Download Actions */}
      <div className="no-print" style={{ marginBottom: '1.25rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '0.35rem' }}>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0 }}>
              Imprimir QR y tarjetas NFC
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
            Imprime directo o descarga en alta resolución para <strong style={{ color: 'var(--text-main)' }}>{venue.name}</strong>.
          </p>
        </div>

        {/* Theme Toggle */}
        {printMode !== 'qr-only' && (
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
              <Moon size={14} /> Oscuro
            </button>
          </div>
        )}
      </div>

      {/* Screen Layout (Preview + Controls) */}
      <div className="qr-split no-print">

        {/* Left: Live Card Preview */}
        <div>
          <PrintableCardFace
            venue={venue}
            publicUrl={publicUrl}
            cardTheme={cardTheme}
            subtitle={subtitle}
            showAddress={showAddress}
            printMode={printMode}
            qrRef={qrSvgRef}
          />
        </div>

        {/* Right: Print Format, Customizer, Download & NFC Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>

          {/* Main Print & Download Studio Card */}
          <div className="surface-card" style={{ padding: '1.45rem' }}>
            {venues && venues.length > 0 && (
              <div style={{ marginBottom: '1.15rem' }}>
                <label className="input-label" htmlFor="qr-venue-select">
                  Local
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

            {/* Format selector for printing */}
            <label className="input-label">Formato de impresión</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px', marginBottom: '1.1rem' }}>
              {[
                { id: 'single', label: '1 tarjeta', hint: 'Mostrador', icon: Square },
                { id: 'grid4', label: '4 por hoja', hint: 'Mesas (2×2)', icon: LayoutGrid },
                { id: 'qr-only', label: 'Solo QR', hint: 'Sticker', icon: QrIcon }
              ].map((opt) => {
                const Icon = opt.icon;
                const active = printMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPrintMode(opt.id)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '3px',
                      padding: '10px 8px',
                      borderRadius: '12px',
                      border: `1.5px solid ${active ? 'var(--primary)' : 'var(--border)'}`,
                      background: active ? 'var(--primary-soft)' : 'var(--bg-surface)',
                      color: active ? 'var(--primary)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <Icon size={18} />
                    <span style={{ fontSize: '0.78rem', fontWeight: 700 }}>{opt.label}</span>
                    <span style={{ fontSize: '0.67rem', color: active ? 'var(--emerald)' : 'var(--text-subtle)' }}>{opt.hint}</span>
                  </button>
                );
              })}
            </div>

            {/* Editable Subtitle & Address Toggle */}
            {printMode !== 'qr-only' && (
              <div style={{ marginBottom: '1.15rem' }}>
                <label className="input-label" htmlFor="qr-subtitle-input">
                  Texto de la tarjeta
                </label>
                <input
                  id="qr-subtitle-input"
                  type="text"
                  className="input-field"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Ej: Escanea el QR para registrar tu visita"
                  style={{ fontSize: '0.86rem', marginBottom: '8px' }}
                />
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-secondary)', cursor: 'pointer', fontWeight: 500 }}>
                  <input
                    type="checkbox"
                    checked={showAddress}
                    onChange={(e) => setShowAddress(e.target.checked)}
                    style={{ accentColor: 'var(--primary)', width: 16, height: 16 }}
                  />
                  Mostrar dirección del local en la tarjeta
                </label>
              </div>
            )}

            {/* Primary Print Button */}
            <button
              type="button"
              onClick={handlePrint}
              className="btn-primary"
              style={{ padding: '13px 20px', fontSize: '0.95rem', marginBottom: '10px' }}
            >
              <Printer size={18} />
              {printMode === 'grid4' ? 'Imprimir 4 tarjetas en 1 hoja' : printMode === 'qr-only' ? 'Imprimir solo QR' : 'Imprimir tarjeta QR'}
            </button>

            {/* Download PNG Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px', marginBottom: '1.1rem' }}>
              <button
                type="button"
                onClick={handleDownloadCardPng}
                disabled={downloading}
                className="btn-secondary"
                style={{ padding: '10px 14px' }}
              >
                <Download size={15} /> Descargar tarjeta PNG
              </button>
              <button
                type="button"
                onClick={handleDownloadQrOnly}
                disabled={downloading}
                className="btn-secondary"
                style={{ padding: '10px 14px' }}
              >
                <QrIcon size={15} /> Descargar solo QR
              </button>
            </div>

            {/* Direct URL & Preview */}
            <label className="input-label" htmlFor="qr-public-url" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Link2 size={14} color="var(--primary)" /> Enlace directo del local
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                id="qr-public-url"
                type="text"
                readOnly
                value={publicUrl}
                className="input-field"
                style={{ flex: '1 1 180px', fontSize: '0.82rem', background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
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
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? 'Copiado' : 'Copiar'}
              </button>
              <button type="button" onClick={onOpenCheckinView} className="btn-secondary" style={{ whiteSpace: 'nowrap' }}>
                <ExternalLink size={15} /> Probar
              </button>
            </div>
          </div>

          {/* NFC Ordering Info for Owners */}
          {!isSuperAdmin && (
            <div
              className="surface-card"
              style={{
                padding: '1.35rem 1.45rem',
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
                  <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: '#065f46', marginBottom: '0.3rem' }}>
                    ¿Quieres stickers NFC físicos para tus mesas?
                  </h3>
                  <p style={{ color: '#047857', fontSize: '0.84rem', lineHeight: '1.5', marginBottom: '0.85rem' }}>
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
            <div className="surface-card" style={{ padding: '1.35rem 1.45rem', borderColor: 'var(--emerald-border)', background: 'var(--emerald-soft)' }}>
              <h4 style={{ fontSize: '0.94rem', fontWeight: 700, color: '#065f46', marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '7px' }}>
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

      {/* Dedicated Print-Only Output (Hidden on screen, crisp on paper!) */}
      <div className={`print-only-area ${printMode === 'grid4' ? 'print-grid-4' : 'print-single'}`}>
        {printMode === 'grid4' ? (
          [0, 1, 2, 3].map((idx) => (
            <div key={idx} className="print-cut-cell">
              <PrintableCardFace
                venue={venue}
                publicUrl={publicUrl}
                cardTheme={cardTheme}
                subtitle={subtitle}
                showAddress={showAddress}
                printMode="single"
                compact
              />
            </div>
          ))
        ) : (
          <div className="print-single-card">
            <PrintableCardFace
              venue={venue}
              publicUrl={publicUrl}
              cardTheme={cardTheme}
              subtitle={subtitle}
              showAddress={showAddress}
              printMode={printMode}
            />
          </div>
        )}
      </div>

      {toast && (
        <div className="toast-banner no-print">
          <CheckCircle2 size={16} color="#34d399" /> {toast}
        </div>
      )}

    </div>
  );
}
