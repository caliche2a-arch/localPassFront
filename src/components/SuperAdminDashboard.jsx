import React, { useState, useEffect } from 'react';
import { Crown, DollarSign, Users, Building2, CheckCircle2, XCircle, RefreshCw, Smartphone, Search, Save, Calendar, ShieldCheck } from 'lucide-react';
import { API_BASE_URL } from '../config';

export function SuperAdminDashboard({ token, onSelectVenueForNfc }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [editingAmount, setEditingAmount] = useState({});
  const [editingMonths, setEditingMonths] = useState({});
  const [editingNfcs, setEditingNfcs] = useState({});

  useEffect(() => {
    fetchAdminData();
  }, [token]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsRes, usersRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/admin/stats`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API_BASE_URL}/api/admin/users`, { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (!statsRes.ok || !usersRes.ok) throw new Error('Error al cargar panel de administración');

      const statsData = await statsRes.json();
      const usersData = await usersRes.json();

      setStats(statsData);
      setUsers(usersData);

      const initialAmounts = {};
      const initialMonths = {};
      const initialNfcs = {};
      usersData.forEach(u => {
        initialAmounts[u.id] = u.amount_paid || 0;
        initialMonths[u.id] = u.months_paid || 1;
        initialNfcs[u.id] = u.nfc_count || 1;
      });
      setEditingAmount(initialAmounts);
      setEditingMonths(initialMonths);
      setEditingNfcs(initialNfcs);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserPayment = async (user) => {
    const newIsPaid = user.is_paid === 1 ? 0 : 1;
    setUpdatingId(user.id);

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${user.id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ is_paid: newIsPaid })
      });

      if (!res.ok) throw new Error('Error actualizando pago');

      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, is_paid: newIsPaid } : u));
      fetchAdminData();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const saveUserData = async (user) => {
    setUpdatingId(user.id);
    const amount = Number(editingAmount[user.id]) || 0;
    const months = Number(editingMonths[user.id]) || 1;
    const nfcs = Number(editingNfcs[user.id]) || 1;

    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${user.id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          plan_type: user.plan_type,
          amount_paid: amount,
          months_paid: months,
          nfc_count: nfcs
        })
      });

      if (!res.ok) throw new Error('Error actualizando usuario');

      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, amount_paid: amount, months_paid: months, nfc_count: nfcs } : u));
      fetchAdminData();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <RefreshCw size={28} className="spin" color="var(--primary)" style={{ margin: '0 auto 0.85rem', display: 'block' }} />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>Cargando panel de administración...</p>
      </div>
    );
  }

  return (
    <div className="page-container">

      {/* Header */}
      <div
        className="surface-card"
        style={{
          padding: '1.35rem 1.5rem',
          marginBottom: '1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem'
        }}
      >
        <div>
          <span className="badge badge-amber" style={{ marginBottom: '0.5rem' }}>
            <Crown size={12} /> Panel SuperAdmin
          </span>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, margin: 0 }}>
            Clientes y control de licencias
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: '4px' }}>
            Gestiona suscripciones, meses pagados, etiquetas NFC y el estado de acceso de cada negocio.
          </p>
        </div>
        <button type="button" onClick={fetchAdminData} className="btn-secondary">
          <RefreshCw size={15} /> Actualizar
        </button>
      </div>

      {/* Error banner if any */}
      {error && (
        <div style={{
          padding: '12px 15px', borderRadius: '12px', marginBottom: '1.15rem',
          background: 'var(--red-soft)', border: '1px solid var(--red-border)',
          color: 'var(--red)', fontSize: '0.88rem', fontWeight: 500
        }}>
          {error}
        </div>
      )}

      {/* Financial KPI Grid */}
      {stats && (
        <div className="kpi-grid-5" style={{ marginBottom: '1.25rem' }}>
          {[
            { label: 'Total recaudado', value: `$${stats.total_revenue.toLocaleString()}`, hint: 'Cobros registrados', icon: DollarSign, bg: 'var(--emerald-soft)', color: 'var(--emerald)', valueColor: 'var(--emerald)' },
            { label: 'Prom. meses', value: `${stats.avg_months_paid || 0} m`, hint: 'Permanencia media', icon: Calendar, bg: 'var(--violet-soft)', color: 'var(--violet)' },
            { label: 'NFCs totales', value: stats.total_nfcs || 0, hint: 'En mesas activas', icon: Smartphone, bg: 'var(--sky-soft)', color: 'var(--sky)' },
            { label: 'Total clientes', value: stats.total_clients, hint: 'Negocios registrados', icon: Users, bg: 'var(--primary-soft)', color: 'var(--primary)' },
            { label: 'Habilitados', value: stats.paid_clients, hint: 'Acceso activo', icon: ShieldCheck, bg: 'var(--emerald-soft)', color: 'var(--emerald)', valueColor: 'var(--emerald)' }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="surface-card" style={{ padding: '1.05rem 1.15rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', gap: '6px' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>{item.label}</span>
                  <div style={{
                    width: 30, height: 30, borderRadius: '8px', background: item.bg, color: item.color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                  }}>
                    <Icon size={15} />
                  </div>
                </div>
                <div className="tabular-nums" style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.55rem',
                  fontWeight: 800,
                  color: item.valueColor || 'var(--text-main)',
                  lineHeight: 1.15
                }}>
                  {item.value}
                </div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)', display: 'block', marginTop: '3px' }}>
                  {item.hint}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Clients Table */}
      <div className="surface-card" style={{ padding: '1.35rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Directorio de negocios</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              Edita meses, NFCs y monto pagado y presiona guardar en cada fila.
            </p>
          </div>

          <div style={{ position: 'relative', minWidth: '0', flex: '1 1 240px', maxWidth: '340px', width: '100%' }}>
            <Search size={15} color="var(--text-subtle)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Buscar por negocio o correo..."
              className="input-field"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '36px', fontSize: '0.86rem', background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
            />
          </div>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Cliente / Negocio</th>
                <th>Locales</th>
                <th>Plan</th>
                <th>Meses</th>
                <th>NFCs</th>
                <th>Total ($)</th>
                <th>Estado</th>
                <th style={{ textAlign: 'right' }}>Acceso</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-muted)' }}>
                    No se encontraron negocios con esa búsqueda
                  </td>
                </tr>
              ) : (
                filteredUsers.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {u.name}
                        {u.role === 'admin' && <span className="badge badge-amber" style={{ fontSize: '0.62rem', padding: '2px 6px' }}>Admin</span>}
                      </div>
                      <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {u.email}
                      </div>
                    </td>

                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        <span className="badge badge-blue" style={{ width: 'fit-content', fontSize: '0.72rem' }}>
                          <Building2 size={11} />
                          {u.venues_count} {u.venues_count === 1 ? 'local' : 'locales'}
                        </span>
                        {u.venues && u.venues.length > 0 && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', maxWidth: '170px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={u.venues.map(v => v.name).join(', ')}>
                            {u.venues.map(v => v.name).join(', ')}
                          </span>
                        )}
                      </div>
                    </td>

                    <td>
                      {u.role === 'admin' ? (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>Plataforma</span>
                      ) : (
                        <select
                          value={u.plan_type}
                          onChange={(e) => {
                            const newPlan = e.target.value;
                            setUsers(prev => prev.map(usr => usr.id === u.id ? { ...usr, plan_type: newPlan } : usr));
                          }}
                          className="input-field"
                          style={{ padding: '5px 8px', fontSize: '0.8rem', width: '112px' }}
                        >
                          <option value="basico">Básico</option>
                          <option value="pro">Pro</option>
                          <option value="premium">Premium</option>
                        </select>
                      )}
                    </td>

                    <td>
                      {u.role === 'admin' ? (
                        <span style={{ color: 'var(--text-subtle)' }}>—</span>
                      ) : (
                        <input
                          type="number"
                          min="1"
                          className="input-field tabular-nums"
                          value={editingMonths[u.id] !== undefined ? editingMonths[u.id] : u.months_paid || 1}
                          onChange={(e) => setEditingMonths({ ...editingMonths, [u.id]: e.target.value })}
                          style={{ width: '62px', padding: '5px 6px', fontSize: '0.82rem', textAlign: 'center' }}
                          aria-label={`Meses pagados de ${u.name}`}
                        />
                      )}
                    </td>

                    <td>
                      {u.role === 'admin' ? (
                        <span style={{ color: 'var(--text-subtle)' }}>—</span>
                      ) : (
                        <input
                          type="number"
                          min="1"
                          className="input-field tabular-nums"
                          value={editingNfcs[u.id] !== undefined ? editingNfcs[u.id] : u.nfc_count || 1}
                          onChange={(e) => setEditingNfcs({ ...editingNfcs, [u.id]: e.target.value })}
                          style={{ width: '62px', padding: '5px 6px', fontSize: '0.82rem', textAlign: 'center' }}
                          aria-label={`Cantidad de NFCs de ${u.name}`}
                        />
                      )}
                    </td>

                    <td>
                      {u.role === 'admin' ? (
                        <span style={{ color: 'var(--text-subtle)' }}>—</span>
                      ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <span style={{ fontSize: '0.85rem', color: 'var(--emerald)', fontWeight: 700 }}>$</span>
                          <input
                            type="number"
                            className="input-field tabular-nums"
                            value={editingAmount[u.id] !== undefined ? editingAmount[u.id] : u.amount_paid || 0}
                            onChange={(e) => setEditingAmount({ ...editingAmount, [u.id]: e.target.value })}
                            style={{ width: '88px', padding: '5px 7px', fontSize: '0.82rem' }}
                            aria-label={`Total pagado por ${u.name}`}
                          />
                          <button
                            type="button"
                            onClick={() => saveUserData(u)}
                            disabled={updatingId === u.id}
                            className="btn-secondary"
                            title="Guardar cambios"
                            style={{
                              padding: '6px 8px',
                              color: 'var(--emerald)',
                              borderColor: 'var(--emerald-border)',
                              background: 'var(--emerald-soft)'
                            }}
                          >
                            <Save size={14} />
                          </button>
                        </div>
                      )}
                    </td>

                    <td>
                      {u.role === 'admin' ? (
                        <span className="badge badge-green">Activo</span>
                      ) : u.is_paid === 1 ? (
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
                          onClick={() => toggleUserPayment(u)}
                          disabled={updatingId === u.id}
                          className={u.is_paid === 1 ? 'btn-secondary btn-ghost-danger' : 'btn-primary'}
                          style={{ width: 'auto', padding: '6px 12px', fontSize: '0.78rem', whiteSpace: 'nowrap' }}
                        >
                          {updatingId === u.id ? '...' : u.is_paid === 1 ? 'Bloquear' : 'Habilitar'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
