import React, { useState, useEffect, useMemo } from 'react';
import {
  Crown, DollarSign, Users, Building2, CheckCircle2, XCircle,
  RefreshCw, Smartphone, Search, Save, Calendar, ShieldCheck
} from 'lucide-react';
import { API_BASE_URL } from '../config';

export function SuperAdminDashboard({ token, onSelectVenueForNfc }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [originalSnapshot, setOriginalSnapshot] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'suspended'
  const [updatingId, setUpdatingId] = useState(null);
  const [editingAmount, setEditingAmount] = useState({});
  const [editingMonths, setEditingMonths] = useState({});
  const [editingNfcs, setEditingNfcs] = useState({});
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchAdminData();
  }, [token]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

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
      const snap = {};
      usersData.forEach(u => {
        initialAmounts[u.id] = u.amount_paid || 0;
        initialMonths[u.id] = u.months_paid || 1;
        initialNfcs[u.id] = u.nfc_count || 1;
        snap[u.id] = {
          plan_type: u.plan_type,
          amount_paid: Number(u.amount_paid || 0),
          months_paid: Number(u.months_paid || 1),
          nfc_count: Number(u.nfc_count || 1)
        };
      });
      setEditingAmount(initialAmounts);
      setEditingMonths(initialMonths);
      setEditingNfcs(initialNfcs);
      setOriginalSnapshot(snap);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isRowDirty = (u) => {
    if (u.role === 'admin') return false;
    const orig = originalSnapshot[u.id];
    if (!orig) return false;
    return (
      u.plan_type !== orig.plan_type ||
      Number(editingAmount[u.id] ?? u.amount_paid ?? 0) !== orig.amount_paid ||
      Number(editingMonths[u.id] ?? u.months_paid ?? 1) !== orig.months_paid ||
      Number(editingNfcs[u.id] ?? u.nfc_count ?? 1) !== orig.nfc_count
    );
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
      showToast(newIsPaid === 1 ? `${user.name} habilitado` : `${user.name} suspendido`);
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
      showToast(`Cambios guardados para ${user.name}`);
      fetchAdminData();
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(() => {
    const active = users.filter(u => u.is_paid === 1 || u.role === 'admin').length;
    const suspended = users.filter(u => u.role !== 'admin' && u.is_paid !== 1).length;
    return { all: users.length, active, suspended };
  }, [users]);

  const planBreakdown = useMemo(() => {
    const clients = users.filter(u => u.role !== 'admin');
    const total = clients.length || 1;
    const basico = clients.filter(u => u.plan_type === 'basico').length;
    const pro = clients.filter(u => u.plan_type === 'pro').length;
    const premium = clients.filter(u => u.plan_type === 'premium').length;
    return {
      total: clients.length,
      basico, pro, premium,
      basicoPct: (basico / total) * 100,
      proPct: (pro / total) * 100,
      premiumPct: (premium / total) * 100
    };
  }, [users]);

  const filteredUsers = users.filter(u => {
    if (statusFilter === 'active' && u.is_paid !== 1 && u.role !== 'admin') return false;
    if (statusFilter === 'suspended' && (u.role === 'admin' || u.is_paid === 1)) return false;
    return (
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  if (loading) {
    return (
      <div style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <RefreshCw size={28} className="spin" color="var(--primary)" style={{ margin: '0 auto 0.85rem', display: 'block' }} />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>Cargando panel de administración...</p>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

      {/* Obsidian Admin Header */}
      <section className="hero-banner">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <span className="badge badge-dark" style={{ color: '#fde68a', borderColor: 'rgba(253,230,138,0.3)', marginBottom: '0.55rem' }}>
              <Crown size={12} /> Panel SuperAdmin
            </span>
            <h1 style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.7rem)', fontWeight: 800, margin: 0 }}>
              Clientes y control de licencias
            </h1>
            <p style={{ color: '#cbd5e1', fontSize: '0.88rem', marginTop: '4px' }}>
              Gestiona suscripciones, meses pagados, etiquetas NFC y el acceso de cada negocio.
            </p>
          </div>
          <button type="button" onClick={fetchAdminData} className="btn-hero-ghost">
            <RefreshCw size={15} /> Actualizar
          </button>
        </div>
      </section>

      {error && (
        <div style={{
          padding: '12px 15px', borderRadius: '12px',
          background: 'var(--red-soft)', border: '1px solid var(--red-border)',
          color: 'var(--red)', fontSize: '0.88rem', fontWeight: 500
        }}>
          {error}
        </div>
      )}

      {/* Financial KPIs with Top Accents */}
      {stats && (
        <section className="kpi-grid-5">
          {[
            { label: 'Total recaudado', value: `$${stats.total_revenue.toLocaleString()}`, hint: 'Cobros registrados', icon: DollarSign, accent: '#059669', bg: 'var(--emerald-soft)', color: 'var(--emerald)', valueColor: 'var(--emerald)' },
            { label: 'Prom. meses', value: `${stats.avg_months_paid || 0} m`, hint: 'Permanencia media', icon: Calendar, accent: '#7c3aed', bg: 'var(--violet-soft)', color: 'var(--violet)' },
            { label: 'NFCs totales', value: stats.total_nfcs || 0, hint: 'En mesas activas', icon: Smartphone, accent: '#0284c7', bg: 'var(--sky-soft)', color: 'var(--sky)' },
            { label: 'Total clientes', value: stats.total_clients, hint: 'Negocios creados', icon: Users, accent: '#2563eb', bg: 'var(--primary-soft)', color: 'var(--primary)' },
            { label: 'Habilitados', value: stats.paid_clients, hint: 'Acceso activo', icon: ShieldCheck, accent: '#10b981', bg: 'var(--emerald-soft)', color: 'var(--emerald)', valueColor: 'var(--emerald)' }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="surface-card" style={{ padding: '1.05rem 1.15rem', borderTop: `3px solid ${item.accent}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', gap: '6px' }}>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>{item.label}</span>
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
        </section>
      )}

      {/* Visual Plan Distribution Bar */}
      {planBreakdown.total > 0 && (
        <section className="surface-card" style={{ padding: '1.15rem 1.35rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '0.65rem' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Distribución de planes ({planBreakdown.total} negocios)
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '0.76rem', fontWeight: 600 }}>
              <span style={{ color: '#2563eb' }}>● Básico: {planBreakdown.basico}</span>
              <span style={{ color: '#7c3aed' }}>● Pro: {planBreakdown.pro}</span>
              <span style={{ color: '#d97706' }}>● Premium: {planBreakdown.premium}</span>
            </div>
          </div>
          <div style={{ display: 'flex', height: '10px', borderRadius: '999px', overflow: 'hidden', background: 'var(--bg-subtle)', gap: '2px' }}>
            {planBreakdown.basicoPct > 0 && <div style={{ width: `${planBreakdown.basicoPct}%`, background: '#2563eb' }} />}
            {planBreakdown.proPct > 0 && <div style={{ width: `${planBreakdown.proPct}%`, background: '#7c3aed' }} />}
            {planBreakdown.premiumPct > 0 && <div style={{ width: `${planBreakdown.premiumPct}%`, background: '#f59e0b' }} />}
          </div>
        </section>
      )}

      {/* Directory Card */}
      <section className="surface-card" style={{ padding: '1.35rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: `Todos (${counts.all})` },
              { id: 'active', label: `Habilitados (${counts.active})` },
              { id: 'suspended', label: `Suspendidos (${counts.suspended})` }
            ].map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`filter-pill ${statusFilter === f.id ? 'active' : ''}`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: 0, flex: '1 1 240px', maxWidth: '340px', width: '100%' }}>
            <Search size={15} color="var(--text-subtle)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Buscar negocio o correo..."
              className="input-field"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ paddingLeft: '36px', fontSize: '0.86rem', background: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="admin-desktop-table data-table-wrap">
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
                    No se encontraron negocios con ese filtro
                  </td>
                </tr>
              ) : (
                filteredUsers.map(u => {
                  const dirty = isRowDirty(u);
                  return (
                    <tr key={u.id} className={dirty ? 'row-dirty' : ''}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {u.name}
                          {u.role === 'admin' && <span className="badge badge-amber" style={{ fontSize: '0.62rem', padding: '2px 6px' }}>Admin</span>}
                          {dirty && <span className="badge badge-amber" style={{ fontSize: '0.6rem', padding: '1px 6px' }}>Sin guardar</span>}
                        </div>
                        <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)', marginTop: '2px' }}>{u.email}</div>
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
                            style={{ padding: '5px 8px', fontSize: '0.8rem', width: '108px' }}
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
                            style={{ width: '60px', padding: '5px 6px', fontSize: '0.82rem', textAlign: 'center' }}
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
                            style={{ width: '60px', padding: '5px 6px', fontSize: '0.82rem', textAlign: 'center' }}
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
                            />
                            <button
                              type="button"
                              onClick={() => saveUserData(u)}
                              disabled={updatingId === u.id}
                              className={dirty ? 'btn-primary btn-emerald' : 'btn-secondary'}
                              title="Guardar cambios"
                              style={{
                                width: 'auto',
                                padding: '6px 9px',
                                fontSize: '0.75rem'
                              }}
                            >
                              <Save size={14} /> {dirty && 'Guardar'}
                            </button>
                          </div>
                        )}
                      </td>

                      <td>
                        {u.role === 'admin' ? (
                          <span className="badge badge-green">Activo</span>
                        ) : u.is_paid === 1 ? (
                          <span className="badge badge-green"><CheckCircle2 size={12} /> Habilitado</span>
                        ) : (
                          <span className="badge badge-red"><XCircle size={12} /> Suspendido</span>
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
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Tap-Friendly Client Cards */}
        <div className="admin-mobile-cards">
          {filteredUsers.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 1rem' }}>
              No se encontraron negocios con ese filtro
            </p>
          ) : (
            filteredUsers.map(u => {
              const dirty = isRowDirty(u);
              return (
                <div
                  key={u.id}
                  style={{
                    border: `1px solid ${dirty ? 'var(--amber-border)' : 'var(--border)'}`,
                    background: dirty ? '#fffbeb' : 'var(--bg-warm)',
                    borderRadius: '16px',
                    padding: '1rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '0.75rem' }}>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: '0.96rem', color: 'var(--text-main)', display: 'block' }}>{u.name}</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', wordBreak: 'break-all' }}>{u.email}</span>
                    </div>
                    {u.role === 'admin' ? (
                      <span className="badge badge-amber">Admin</span>
                    ) : u.is_paid === 1 ? (
                      <span className="badge badge-green">Activo</span>
                    ) : (
                      <span className="badge badge-red">Suspendido</span>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: u.role !== 'admin' ? '0.85rem' : 0 }}>
                    <span className="badge badge-blue">
                      <Building2 size={11} /> {u.venues_count} {u.venues_count === 1 ? 'local' : 'locales'}
                    </span>
                    {u.venues && u.venues.length > 0 && (
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        {u.venues.map(v => v.name).join(', ')}
                      </span>
                    )}
                  </div>

                  {u.role !== 'admin' && (
                    <>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                        <div>
                          <label className="input-label" style={{ fontSize: '0.72rem' }}>Plan</label>
                          <select
                            value={u.plan_type}
                            onChange={(e) => {
                              const newPlan = e.target.value;
                              setUsers(prev => prev.map(usr => usr.id === u.id ? { ...usr, plan_type: newPlan } : usr));
                            }}
                            className="input-field"
                            style={{ padding: '7px 9px', fontSize: '0.84rem' }}
                          >
                            <option value="basico">Básico</option>
                            <option value="pro">Pro</option>
                            <option value="premium">Premium</option>
                          </select>
                        </div>
                        <div>
                          <label className="input-label" style={{ fontSize: '0.72rem' }}>Total ($)</label>
                          <input
                            type="number"
                            className="input-field tabular-nums"
                            value={editingAmount[u.id] !== undefined ? editingAmount[u.id] : u.amount_paid || 0}
                            onChange={(e) => setEditingAmount({ ...editingAmount, [u.id]: e.target.value })}
                            style={{ padding: '7px 9px', fontSize: '0.84rem' }}
                          />
                        </div>
                        <div>
                          <label className="input-label" style={{ fontSize: '0.72rem' }}>Meses</label>
                          <input
                            type="number"
                            min="1"
                            className="input-field tabular-nums"
                            value={editingMonths[u.id] !== undefined ? editingMonths[u.id] : u.months_paid || 1}
                            onChange={(e) => setEditingMonths({ ...editingMonths, [u.id]: e.target.value })}
                            style={{ padding: '7px 9px', fontSize: '0.84rem' }}
                          />
                        </div>
                        <div>
                          <label className="input-label" style={{ fontSize: '0.72rem' }}>NFCs</label>
                          <input
                            type="number"
                            min="1"
                            className="input-field tabular-nums"
                            value={editingNfcs[u.id] !== undefined ? editingNfcs[u.id] : u.nfc_count || 1}
                            onChange={(e) => setEditingNfcs({ ...editingNfcs, [u.id]: e.target.value })}
                            style={{ padding: '7px 9px', fontSize: '0.84rem' }}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                        <button
                          type="button"
                          onClick={() => saveUserData(u)}
                          disabled={updatingId === u.id}
                          className={dirty ? 'btn-primary btn-emerald' : 'btn-secondary'}
                          style={{ flex: 1, width: 'auto', padding: '9px 12px', fontSize: '0.82rem' }}
                        >
                          <Save size={14} /> Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleUserPayment(u)}
                          disabled={updatingId === u.id}
                          className={u.is_paid === 1 ? 'btn-secondary btn-ghost-danger' : 'btn-primary'}
                          style={{ flex: 1, width: 'auto', padding: '9px 12px', fontSize: '0.82rem' }}
                        >
                          {updatingId === u.id ? '...' : u.is_paid === 1 ? 'Bloquear' : 'Habilitar'}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {toast && (
        <div className="toast-banner">
          <CheckCircle2 size={16} color="#34d399" /> {toast}
        </div>
      )}

    </div>
  );
}
