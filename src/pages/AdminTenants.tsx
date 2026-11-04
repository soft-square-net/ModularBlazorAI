import React, { useState, useEffect } from 'react';

interface Tenant {
  id: string;
  identifier: string;
  name: string;
  provider: string;
  connectionString: string;
  adminEmail: string;
  isActive: boolean;
  validUpto: string;
}

interface ProvisioningLog {
  id: string;
  tenantId: string;
  action: string;
  status: string;
  timestamp: string;
}

export const AdminTenants: React.FC = () => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [logs, setLogs] = useState<ProvisioningLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [provider, setProvider] = useState('PostgreSql');

  const fetchData = async () => {
    try {
      const [tenantsRes, logsRes] = await Promise.all([
        fetch('/api/v1/tenants'),
        fetch('/api/v1/tenants/provisioning')
      ]);
      const tenantsData = await tenantsRes.json();
      const logsData = await logsRes.json();
      setTenants(tenantsData.data || []);
      setLogs(logsData || []);
    } catch (err) {
      console.error('Error loading tenants:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !identifier) return;

    try {
      const res = await fetch('/api/v1/tenants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, identifier, adminEmail, provider })
      });
      if (res.ok) {
        setName('');
        setIdentifier('');
        setAdminEmail('');
        setShowCreate(false);
        fetchData();
      }
    } catch (err) {
      console.error('Error creating tenant:', err);
    }
  };

  const toggleTenant = async (id: string, currentlyActive: boolean) => {
    const endpoint = currentlyActive ? `/api/v1/tenants/${id}/deactivate` : `/api/v1/tenants/${id}/activate`;
    try {
      await fetch(endpoint, { method: 'POST' });
      fetchData();
    } catch (err) {
      console.error('Error updating tenant:', err);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ margin: 0 }}>Multi-Tenancy Management</h1>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          + Provision Tenant
        </button>
      </div>

      <p className="hint">
        Multi-tenant database isolation, Finbuckle tenancy resolution, and automated database provisioning runner.
      </p>

      {showCreate && (
        <div className="panel" style={{ maxWidth: 540, margin: '1.25rem 0' }}>
          <h3 style={{ margin: '0 0 1rem' }}>Provision New Tenant</h3>
          <form onSubmit={handleCreateTenant}>
            <div>
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: 4 }}>Tenant Name:</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Gamma Enterprises"
                style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border)', borderRadius: 6 }}
                required
              />
            </div>
            <div style={{ marginTop: '0.75rem' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: 4 }}>Identifier (URL / Header slug):</label>
              <input
                type="text"
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                placeholder="e.g. gamma"
                style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border)', borderRadius: 6 }}
                required
              />
            </div>
            <div style={{ marginTop: '0.75rem' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: 4 }}>Admin Email:</label>
              <input
                type="email"
                value={adminEmail}
                onChange={e => setAdminEmail(e.target.value)}
                placeholder="admin@gamma.com"
                style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border)', borderRadius: 6 }}
              />
            </div>
            <div style={{ marginTop: '0.75rem' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: 4 }}>Database Provider:</label>
              <select
                value={provider}
                onChange={e => setProvider(e.target.value)}
                style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border)', borderRadius: 6, background: '#fff' }}
              >
                <option value="PostgreSql">PostgreSQL</option>
                <option value="SqlServer">SQL Server</option>
                <option value="MySql">MySQL</option>
              </select>
            </div>
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn btn-primary btn-sm">Provision Database</button>
              <button type="button" className="btn btn-sm" onClick={() => setShowCreate(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="route-loading"><span className="spinner"></span> Loading tenants…</div>
      ) : (
        <>
          <table className="modules">
            <thead>
              <tr>
                <th>Identifier</th>
                <th>Name</th>
                <th>Database Provider</th>
                <th>Admin Email</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map(t => (
                <tr key={t.id}>
                  <td><code>{t.identifier}</code></td>
                  <td><strong>{t.name}</strong></td>
                  <td>{t.provider}</td>
                  <td><small>{t.adminEmail}</small></td>
                  <td>
                    <span className={`badge ${t.isActive ? 'badge-on' : 'badge-off'}`}>
                      {t.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    {t.id !== 'root' && (
                      <button
                        className={`btn btn-sm ${t.isActive ? 'btn-danger' : 'btn-primary'}`}
                        onClick={() => toggleTenant(t.id, t.isActive)}
                      >
                        {t.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3 style={{ marginTop: '2.5rem', marginBottom: '0.5rem' }}>Tenant Provisioning Logs</h3>
          <table className="modules">
            <thead>
              <tr>
                <th>Log ID</th>
                <th>Tenant ID</th>
                <th>Action</th>
                <th>Result</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id}>
                  <td><code>{log.id}</code></td>
                  <td>{log.tenantId}</td>
                  <td>{log.action}</td>
                  <td><span className="badge badge-on">{log.status}</span></td>
                  <td><small>{new Date(log.timestamp).toLocaleString()}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};
