import React from 'react';

export function LocalPassMark({ size = 36, variant = 'default' }) {
  const isMonoLight = variant === 'light';
  const gradId = `lp-grad-${size}-${variant}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0, display: 'block' }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="55%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>
      </defs>

      {/* Rounded squircle badge */}
      <rect
        width="40"
        height="40"
        rx="11"
        fill={isMonoLight ? 'rgba(255,255,255,0.18)' : `url(#${gradId})`}
      />

      {/* Subtle inner highlight border */}
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="10.25"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.5"
      />

      {/* Stylized Location Pin forming a welcoming Pass */}
      <path
        d="M20 8.5C14.75 8.5 10.5 12.66 10.5 17.8C10.5 23.62 16.92 29.74 19.16 31.66C19.64 32.07 20.36 32.07 20.84 31.66C23.08 29.74 29.5 23.62 29.5 17.8C29.5 12.66 25.25 8.5 20 8.5Z"
        stroke="#ffffff"
        strokeWidth="2.3"
        strokeLinejoin="round"
        fill="rgba(255,255,255,0.08)"
      />

      {/* Contactless NFC tap wave inside the pin */}
      <circle cx="15.8" cy="18" r="1.55" fill="#6ee7b7" />
      <path
        d="M18.65 15.05C20.22 16.68 20.22 19.32 18.65 20.95"
        stroke="#6ee7b7"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M21.85 13.05C24.5 15.78 24.5 20.22 21.85 22.95"
        stroke="#ffffff"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LocalPassLogo({ size = 36, showSubtitle = false, subtitle = '', badge = null, onClick, variant = 'default' }) {
  const isLight = variant === 'light';
  const fontSize = Math.round(size * 0.5);

  return (
    <div
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size <= 24 ? '8px' : '11px',
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none'
      }}
    >
      <LocalPassMark size={size} variant={variant} />
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', lineHeight: 1 }}>
          <span
            style={{
              fontFamily: 'var(--font-heading)',
              fontWeight: 800,
              fontSize: `${fontSize}px`,
              letterSpacing: '-0.03em',
              color: isLight ? '#ffffff' : 'var(--text-main)'
            }}
          >
            Local<span style={{ color: isLight ? '#6ee7b7' : 'var(--primary)' }}>Pass</span>
          </span>
          {badge}
        </div>
        {showSubtitle && subtitle && (
          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 500,
              color: isLight ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)',
              marginTop: '3px',
              lineHeight: 1.1,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
