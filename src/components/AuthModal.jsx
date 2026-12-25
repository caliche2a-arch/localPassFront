import React, { useState } from 'react';
import { User, Lock, Mail, LogIn, UserPlus, X, KeyRound, Phone, CheckCircle, AlertTriangle } from 'lucide-react';
import { API_BASE_URL } from '../config';
import { LocalPassMark } from './LocalPassLogo';

export function AuthModal({ isOpen, onClose, onLoginSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [paymentBlocked, setPaymentBlocked] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPaymentBlocked(false);
    setSuccessMessage(null);

    if (mode === 'forgot') {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, new_password: password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error al reestablecer la contraseña');
        setSuccessMessage(data.message);
        setTimeout(() => setMode('login'), 3000);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
      return;
    }

    const endpoint = mode === 'register' ? `${API_BASE_URL}/api/auth/register` : `${API_BASE_URL}/api/auth/login`;
    const payload = mode === 'register' ? { name, email, password, plan_type: 'basico' } : { email, password };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.is_paid_blocked) {
          setPaymentBlocked(true);
          setError(data.message);
        } else {
          throw new Error(data.error || 'Error de autenticación');
        }
      } else {
        onLoginSuccess(data.token, data.user);
        onClose();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="surface-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '430px',
          padding: '2rem 1.75rem',
          position: 'relative',
          borderRadius: '22px',
          boxShadow: 'var(--shadow-lg)'
        }}
      >

        <button
          type="button"
          onClick={onClose}
          style={{
            position: 'absolute', top: 14, right: 14,
            background: 'var(--bg-subtle)', border: 'none', borderRadius: '8px',
            color: 'var(--text-muted)', cursor: 'pointer', padding: '6px',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}
          aria-label="Cerrar"
        >
          <X size={18} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.85rem' }}>
            <LocalPassMark size={48} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: 0 }}>
            {mode === 'register' ? 'Crear cuenta de local' : mode === 'forgot' ? 'Recuperar contraseña' : 'Bienvenido a LocalPass'}
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '5px' }}>
            {mode === 'register'
              ? 'Activa tu Plan Básico y gestiona tus visitas'
              : mode === 'forgot'
                ? 'Ingresa tu correo y define tu nueva contraseña'
                : 'Inicia sesión para ver el panel de tu negocio'}
          </p>
        </div>

        {/* Success Alert */}
        {successMessage && (
          <div style={{
            background: 'var(--emerald-soft)', border: '1px solid var(--emerald-border)',
            color: '#065f46', padding: '11px 13px', borderRadius: '11px',
            fontSize: '0.84rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px'
          }}>
            <CheckCircle size={17} color="var(--emerald)" /> {successMessage}
          </div>
        )}

        {/* Payment Blocked Alert */}
        {paymentBlocked ? (
          <div style={{
            padding: '1.35rem', textAlign: 'center', marginBottom: '1rem',
            borderRadius: '14px', border: '1px solid var(--amber-border)', background: 'var(--amber-soft)'
          }}>
            <AlertTriangle size={32} color="var(--amber)" style={{ margin: '0 auto 0.5rem', display: 'block' }} />
            <h3 style={{ color: '#92400e', fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.45rem' }}>
              Cuenta inactiva por pago pendiente
            </h3>
            <p style={{ fontSize: '0.84rem', color: '#b45309', lineHeight: '1.5', marginBottom: '1rem' }}>
              {error}
            </p>
            <a
              href="https://wa.me/573183763021?text=Hola,%20quisiera%20renovar%20el%20pago%20de%20mi%20cuenta%20en%20LocalPass%20NFC"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary btn-whatsapp"
              style={{ width: 'auto', padding: '10px 18px', fontSize: '0.85rem' }}
            >
              <Phone size={15} /> Renovar en WhatsApp (318 376 3021)
            </a>
          </div>
        ) : error && (
          <div style={{
            background: 'var(--red-soft)', border: '1px solid var(--red-border)',
            color: 'var(--red)', padding: '10px 13px', borderRadius: '10px',
            fontSize: '0.84rem', marginBottom: '1rem', fontWeight: 500
          }}>
            {error}
          </div>
        )}

        {/* Form */}
        {!paymentBlocked && (
          <form onSubmit={handleSubmit}>

            {mode === 'register' && (
              <div style={{ marginBottom: '1rem' }}>
                <label className="input-label">Nombre del negocio o dueño</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} color="var(--text-subtle)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  <input
                    type="text"
                    required
                    placeholder="Ej: Café El Poblado"
                    className="input-field"
                    style={{ paddingLeft: '38px' }}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div style={{ marginBottom: '1rem' }}>
              <label className="input-label">Correo electrónico</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="var(--text-subtle)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  type="email"
                  required
                  placeholder="correo@ejemplo.com"
                  className="input-field"
                  style={{ paddingLeft: '38px' }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div style={{ marginBottom: mode === 'login' ? '0.65rem' : '1.25rem' }}>
              <label className="input-label">
                {mode === 'forgot' ? 'Nueva contraseña' : 'Contraseña'}
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} color="var(--text-subtle)" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="input-field"
                  style={{ paddingLeft: '38px' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {mode === 'login' && (
              <div style={{ textAlign: 'right', marginBottom: '1.15rem' }}>
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setError(null); }}
                  style={{
                    background: 'none', border: 'none', color: 'var(--primary)',
                    fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary" style={{ padding: '12px 20px', marginBottom: '1rem' }}>
              {loading ? (
                'Procesando...'
              ) : mode === 'register' ? (
                <><UserPlus size={17} /> Crear cuenta (Plan Básico)</>
              ) : mode === 'forgot' ? (
                <><KeyRound size={17} /> Reestablecer contraseña</>
              ) : (
                <><LogIn size={17} /> Entrar al panel</>
              )}
            </button>

            <div style={{ textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              {mode !== 'login' ? (
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(null); setPaymentBlocked(false); }}
                  style={{
                    background: 'none', border: 'none', color: 'var(--primary)',
                    fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  Volver a iniciar sesión
                </button>
              ) : (
                <>
                  ¿No tienes cuenta?{' '}
                  <button
                    type="button"
                    onClick={() => { setMode('register'); setError(null); setPaymentBlocked(false); }}
                    style={{
                      background: 'none', border: 'none', color: 'var(--primary)',
                      fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer'
                    }}
                  >
                    Regístrate gratis
                  </button>
                </>
              )}
            </div>

          </form>
        )}

      </div>
    </div>
  );
}
