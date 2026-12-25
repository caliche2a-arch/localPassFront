import React, { useState, useEffect } from 'react';
import { Crown, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { API_BASE_URL } from '../config';

export function AdminUsersManager({ token }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, [token]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE_URL}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Error al cargar lista de usuarios');
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserPayment = async (userId, currentIsPaid) => {
    const newIsPaid = currentIsPaid === 1 ? 0 : 1;
    setUpdatingId(userId);

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ is_paid: newIsPaid })
      });

      if (!res.ok) throw new Error('Error al actualizar estado');

      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_paid: newIsPaid } : u));
    } catch (err) {
      alert('No se pudo actualizar el pago: ' + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const updatePlanType = async (userId, newPlan) => {
    setUpdatingId(userId);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ plan_type: newPlan })
      });

      if (!res.ok) throw new Error('Error al actualizar plan');
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, plan_type: newPlan } : u));
    } catch (err) {
      alert('Error actualizando plan: ' + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="surface-card" style={{ padding: '2rem', textAlign: 'center' }}>
        <RefreshCw size={24} className="spin" color="var(--primary)" style={{ margin: '0 auto 0.5rem', display: 'block' }} />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>Cargando directorio de usuarios...</p>
      </div>
    );
  }

  return (
    <div className="surface-card" style={{ padding: '1.35rem' }}>
      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
          <Crown size={19} color="var(--amber)" /> Directorio de usuarios y licencias
        </h3>
      </div>

      {error && <p style={{ color: 'var(--red)', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</p>}

      <div className="data-table-wrap">
        <table className="data-table" style={{ minWidth: '680px' }}>
          <thead>
            <tr>
              <th>Usuario / Negocio</th>
              <th>Correo</th>
              <th>Sedes</th>
              <th>Plan</th>
              <th>Estado</th>
              <th style={{ textAlign: 'right' }}>Acción</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                  {u.name} {u.role === 'admin' && <span className="badge badge-amber" style={{ fontSize: '0.62rem', marginLeft: '6px' }}>Admin</span>}
                </td>
                <td>{u.email}</td>
                <td>
                  <span className="badge badge-blue">{u.venues_count} sedes</span>
                </td>
                <td>
                  <select
                    value={u.plan_type}
                    onChange={(e) => updatePlanType(u.id, e.target.value)}
                    disabled={updatingId === u.id || u.role === 'admin'}
                    className="input-field"
                    style={{ padding: '5px 8px', fontSize: '0.8rem', width: 'auto' }}
                  >
                    <option value="basico">Plan Básico</option>
                    <option value="pro">Plan Pro</option>
                    <option value="premium">Plan Premium</option>
                  </select>
                </td>
                <td>
                  {u.is_paid === 1 ? (
                    <span className="badge badge-green">
                      <CheckCircle2 size={12} /> Habilitado
                    </span>
                  ) : (
                    <span className="badge badge-red">
                      <XCircle size={12} /> Suspendido
                    </span>
                  )}
                </td>
                <td style={{ textAlign: 'right' }}>
                  {u.role !== 'admin' && (
                    <button
                      type="button"
                      onClick={() => toggleUserPayment(u.id, u.is_paid)}
                      disabled={updatingId === u.id}
                      className={u.is_paid === 1 ? 'btn-secondary btn-ghost-danger' : 'btn-primary'}
                      style={{ width: 'auto', padding: '6px 12px', fontSize: '0.78rem' }}
                    >
                      {updatingId === u.id ? '...' : u.is_paid === 1 ? 'Bloquear' : 'Habilitar'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
