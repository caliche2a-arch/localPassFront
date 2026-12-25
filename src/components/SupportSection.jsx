import React, { useState } from 'react';
import {
  Phone, MessageSquare, Headphones, HelpCircle, ShieldCheck,
  Smartphone, QrCode, ArrowUpRight, ChevronDown
} from 'lucide-react';

export function SupportSection() {
  const supportPhone = "3183763021";
  const whatsappUrl = `https://wa.me/573183763021?text=Hola%20Carlos,%20necesito%20ayuda%20con%20la%20app%20de%20Registro%20de%20Locales%20y%20NFC`;
  const [openIdx, setOpenIdx] = useState(0);

  const faqs = [
    {
      icon: ShieldCheck,
      iconBg: 'var(--emerald-soft)',
      iconColor: 'var(--emerald)',
      question: '¿Cómo funciona la seguridad si el cliente guarda la URL?',
      answer: 'El sistema calcula la distancia en metros entre el GPS del celular del cliente y la ubicación de tu local usando la fórmula de Haversine. Si intenta registrarse fuera del radio permitido (ej. más de 50m), el registro se bloquea automáticamente.'
    },
    {
      icon: Smartphone,
      iconBg: 'var(--primary-soft)',
      iconColor: 'var(--primary)',
      question: '¿Cómo solicito los stickers NFC para las mesas de mi local?',
      answer: 'Puedes pedir las etiquetas NFC físicas ya programadas llamando o escribiendo por WhatsApp al 318 376 3021. Te las enviamos listas para pegar en cada mesa o mostrador de tu establecimiento.'
    },
    {
      icon: QrCode,
      iconBg: 'var(--sky-soft)',
      iconColor: 'var(--sky)',
      question: '¿Puedo usar el código QR mientras llegan los stickers NFC?',
      answer: 'Sí. Puedes elegir estilo claro u oscuro e imprimir la tarjeta QR desde la sección QR y NFC. Funciona con el mismo nivel de validación GPS que las etiquetas NFC.'
    }
  ];

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

      {/* Obsidian Support Hero */}
      <section className="hero-banner" style={{ textAlign: 'center', padding: '2rem 1.75rem' }}>
        <div style={{
          width: 56, height: 56, borderRadius: '16px',
          background: 'rgba(110, 231, 183, 0.16)', border: '1px solid rgba(110, 231, 183, 0.3)',
          color: '#6ee7b7',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 0.9rem'
        }}>
          <Headphones size={28} />
        </div>

        <span className="badge badge-dark" style={{ color: '#6ee7b7', borderColor: 'rgba(110,231,183,0.3)', marginBottom: '0.65rem' }}>
          <span className="live-dot" /> Soporte directo activo
        </span>

        <h1 style={{ fontSize: 'clamp(1.45rem, 3vw, 1.9rem)', fontWeight: 800, marginBottom: '0.45rem' }}>
          ¿En qué podemos ayudarte?
        </h1>
        <p style={{ color: '#cbd5e1', fontSize: '0.94rem', maxWidth: '480px', margin: '0 auto' }}>
          Atendemos dudas de configuración GPS, tu cuenta o pedidos de stickers NFC físicos para tus mesas.
        </p>
      </section>

      {/* Contact Action Cards */}
      <section className="support-grid">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="surface-card surface-card-interactive"
          style={{
            padding: '1.4rem',
            textDecoration: 'none',
            borderRadius: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            background: '#f0fdf4',
            borderColor: '#bbf7d0'
          }}
        >
          <div style={{
            width: 48, height: 48, borderRadius: '14px', background: '#16a34a',
            color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <MessageSquare size={23} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 800, color: '#14532d', fontSize: '1rem' }}>
              WhatsApp directo <ArrowUpRight size={16} />
            </div>
            <div style={{ fontSize: '0.86rem', color: '#166534', marginTop: '2px' }}>+57 318 376 3021</div>
            <div style={{ fontSize: '0.73rem', color: '#15803d', fontWeight: 600, marginTop: '2px' }}>Respuesta rápida</div>
          </div>
        </a>

        <a
          href={`tel:${supportPhone}`}
          className="surface-card surface-card-interactive"
          style={{
            padding: '1.4rem',
            textDecoration: 'none',
            borderRadius: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            background: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)'
          }}
        >
          <div style={{
            width: 48, height: 48, borderRadius: '14px', background: 'var(--obsidian)',
            color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
          }}>
            <Phone size={23} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 800, color: 'var(--text-main)', fontSize: '1rem' }}>
              Llamar a soporte <ArrowUpRight size={16} />
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '2px' }}>318 376 3021</div>
            <div style={{ fontSize: '0.73rem', color: 'var(--emerald)', fontWeight: 600, marginTop: '2px' }}>Línea directa</div>
          </div>
        </a>
      </section>

      {/* Expandable FAQ Accordion */}
      <section className="surface-card" style={{ padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <HelpCircle size={19} color="var(--primary)" /> Preguntas frecuentes
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          {faqs.map((faq, idx) => {
            const Icon = faq.icon;
            const isOpen = openIdx === idx;
            return (
              <div key={faq.question} className={`faq-item ${isOpen ? 'open' : ''}`}>
                <button
                  type="button"
                  className="faq-trigger"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: '10px',
                      background: faq.iconBg, color: faq.iconColor,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}>
                      <Icon size={17} />
                    </div>
                    <span>{faq.question}</span>
                  </div>
                  <ChevronDown
                    size={18}
                    color="var(--text-muted)"
                    style={{
                      flexShrink: 0,
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease'
                    }}
                  />
                </button>
                {isOpen && (
                  <div style={{ padding: '0 1.15rem 1.1rem 3.9rem', fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}
