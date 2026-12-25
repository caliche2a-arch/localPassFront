import React from 'react';
import { Phone, MessageSquare, Headphones, HelpCircle, ShieldCheck, Smartphone, QrCode, ArrowUpRight } from 'lucide-react';

export function SupportSection() {
  const supportPhone = "3183763021";
  const whatsappUrl = `https://wa.me/573183763021?text=Hola%20Carlos,%20necesito%20ayuda%20con%20la%20app%20de%20Registro%20de%20Locales%20y%20NFC`;

  const faqs = [
    {
      icon: ShieldCheck,
      iconBg: 'var(--emerald-soft)',
      iconColor: 'var(--emerald)',
      question: '¿Cómo funciona la seguridad si el cliente guarda la URL?',
      answer: 'El sistema calcula la distancia en metros entre el GPS del celular del cliente y la ubicación de tu local usando la fórmula de Haversine. Si intenta registrarse fuera del radio permitido (ej. más de 50m), el registro se bloquea.'
    },
    {
      icon: Smartphone,
      iconBg: 'var(--primary-soft)',
      iconColor: 'var(--primary)',
      question: '¿Cómo solicito los stickers NFC para las mesas de mi local?',
      answer: 'Puedes pedir las etiquetas NFC físicas ya programadas llamando o escribiendo por WhatsApp al 318 376 3021. Te las enviamos listas para colocar en tu establecimiento.'
    },
    {
      icon: QrCode,
      iconBg: 'var(--sky-soft)',
      iconColor: 'var(--sky)',
      question: '¿Puedo usar el código QR mientras llegan los stickers NFC?',
      answer: 'Sí. Puedes imprimir la tarjeta QR desde la sección QR y NFC y colocarla en tus mesas. Funciona con la misma validación GPS que las etiquetas NFC.'
    }
  ];

  return (
    <div style={{ maxWidth: '820px', margin: '0 auto', width: '100%' }}>

      {/* Header */}
      <div className="surface-card" style={{ padding: '2rem 1.75rem', textAlign: 'center', marginBottom: '1.25rem' }}>
        <div style={{
          width: 56, height: 56, borderRadius: '16px',
          background: 'var(--emerald-soft)', border: '1px solid var(--emerald-border)',
          color: 'var(--emerald)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 1rem'
        }}>
          <Headphones size={28} />
        </div>

        <span className="badge badge-green" style={{ marginBottom: '0.65rem' }}>
          Soporte directo activo
        </span>

        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.45rem' }}>
          ¿En qué podemos ayudarte?
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem', maxWidth: '480px', margin: '0 auto 1.5rem' }}>
          Resolvemos tus dudas sobre geolocalización, tu cuenta o pedidos de stickers NFC para tus mesas.
        </p>

        {/* Contact Actions */}
        <div className="support-grid">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="surface-card surface-card-interactive"
            style={{
              padding: '1.35rem',
              textDecoration: 'none',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              textAlign: 'left',
              background: '#f0fdf4',
              borderColor: '#bbf7d0'
            }}
          >
            <div style={{
              width: 46, height: 46, borderRadius: '12px', background: '#16a34a',
              color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <MessageSquare size={22} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700, color: '#14532d', fontSize: '0.98rem' }}>
                WhatsApp directo <ArrowUpRight size={15} />
              </div>
              <div style={{ fontSize: '0.84rem', color: '#166534', marginTop: '2px' }}>+57 318 376 3021</div>
              <div style={{ fontSize: '0.73rem', color: '#15803d', fontWeight: 600, marginTop: '2px' }}>Respuesta rápida</div>
            </div>
          </a>

          <a
            href={`tel:${supportPhone}`}
            className="surface-card surface-card-interactive"
            style={{
              padding: '1.35rem',
              textDecoration: 'none',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              textAlign: 'left',
              background: 'var(--primary-soft)',
              borderColor: '#bfdbfe'
            }}
          >
            <div style={{
              width: 46, height: 46, borderRadius: '12px', background: 'var(--primary)',
              color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
            }}>
              <Phone size={22} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 700, color: '#1e3a8a', fontSize: '0.98rem' }}>
                Llamar a soporte <ArrowUpRight size={15} />
              </div>
              <div style={{ fontSize: '0.84rem', color: '#1d4ed8', marginTop: '2px' }}>318 376 3021</div>
              <div style={{ fontSize: '0.73rem', color: '#2563eb', fontWeight: 600, marginTop: '2px' }}>Línea directa</div>
            </div>
          </a>
        </div>
      </div>

      {/* FAQ */}
      <div className="surface-card" style={{ padding: '1.5rem 1.75rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <HelpCircle size={19} color="var(--primary)" /> Preguntas frecuentes
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {faqs.map((faq) => {
            const Icon = faq.icon;
            return (
              <div
                key={faq.question}
                style={{
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  borderRadius: '14px',
                  padding: '1rem 1.15rem',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px'
                }}
              >
                <div style={{
                  width: 34, height: 34, borderRadius: '10px',
                  background: faq.iconBg, color: faq.iconColor,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  marginTop: '1px'
                }}>
                  <Icon size={17} />
                </div>
                <div>
                  <h3 style={{ fontSize: '0.93rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
                    {faq.question}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.55', margin: 0 }}>
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
