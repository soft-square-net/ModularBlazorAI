import React, { useState } from 'react';
import { useModules } from '../context/ModuleContext';

interface Endpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  category: string;
  summary: string;
  authRequired: boolean;
  sampleBody?: any;
}

const endpoints: Endpoint[] = [
  { method: 'GET', path: '/api/modules/core', category: 'Catalog', summary: 'Startup modules manifest', authRequired: false },
  { method: 'GET', path: '/api/me/modules?role=admin', category: 'Catalog', summary: 'User-specific module manifest by role', authRequired: true },
  { method: 'POST', path: '/api/v1/identity/tokens', category: 'Identity', summary: 'Obtain JWT and refresh token with multi-tenant X-Tenant header', authRequired: false, sampleBody: { userName: 'admin', password: '123Pa$$word!', tenant: 'root' } },
  { method: 'GET', path: '/api/v1/identity/users', category: 'Identity', summary: 'List tenant users', authRequired: true },
  { method: 'POST', path: '/api/v1/identity/users/register', category: 'Identity', summary: 'Register user in AuthDbContext', authRequired: true, sampleBody: { userName: 'charlie', role: 'user', tenantId: 'root' } },
  { method: 'GET', path: '/api/v1/identity/api-keys', category: 'Identity', summary: 'List API keys', authRequired: true },
  { method: 'GET', path: '/api/v1/tenants', category: 'Multitenancy', summary: 'List platform tenants', authRequired: true },
  { method: 'POST', path: '/api/v1/tenants', category: 'Multitenancy', summary: 'Create and provision tenant database', authRequired: true, sampleBody: { name: 'Delta Corp', identifier: 'delta', provider: 'PostgreSql' } },
  { method: 'GET', path: '/api/v1/tenants/provisioning', category: 'Multitenancy', summary: 'Read database provisioning logs', authRequired: true },
  { method: 'GET', path: '/api/v1/modules/packages', category: 'Module Store', summary: 'Read stored modules in file store', authRequired: true },
  { method: 'GET', path: '/api/v1/elsa/info', category: 'Elsa Workflows', summary: 'Elsa 3 Workflows API status and tenant', authRequired: false }
];

export const ApiDocs: React.FC = () => {
  const { activeTenant, currentUser } = useModules();
  const [selectedEndpoint, setSelectedEndpoint] = useState<Endpoint>(endpoints[0]);
  const [responseOutput, setResponseOutput] = useState<string | null>(null);
  const [executing, setExecuting] = useState(false);

  const handleExecute = async () => {
    setExecuting(true);
    setResponseOutput(null);

    try {
      const headers: Record<string, string> = {
        'X-Tenant': activeTenant
      };
      if (selectedEndpoint.sampleBody) {
        headers['Content-Type'] = 'application/json';
      }
      if (currentUser?.token) {
        headers['Authorization'] = `Bearer ${currentUser.token}`;
      }

      const res = await fetch(selectedEndpoint.path, {
        method: selectedEndpoint.method,
        headers,
        body: selectedEndpoint.sampleBody ? JSON.stringify(selectedEndpoint.sampleBody) : undefined
      });

      const json = await res.json();
      setResponseOutput(JSON.stringify(json, null, 2));
    } catch (err: any) {
      setResponseOutput(`Error executing endpoint: ${err.message}`);
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ margin: 0 }}>API Documentation & Explorer</h1>
        <div className="badge badge-pill">Scalar / NSwag Interactive API</div>
      </div>

      <p className="hint">
        Interactive endpoint console exploring identity, multi-tenancy, dynamic module distribution, and Elsa workflows.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '1.5rem', marginTop: '1.25rem' }}>
        <div className="panel" style={{ margin: 0, padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '0.75rem 1rem', background: '#eef0f4', borderBottom: '1px solid var(--border)', fontWeight: 600 }}>
            Available Endpoints
          </div>
          <div style={{ maxHeight: 520, overflowY: 'auto' }}>
            {endpoints.map((ep, i) => (
              <div
                key={i}
                onClick={() => { setSelectedEndpoint(ep); setResponseOutput(null); }}
                style={{
                  padding: '0.65rem 1rem',
                  borderBottom: '1px solid var(--border)',
                  cursor: 'pointer',
                  background: selectedEndpoint === ep ? '#f0f5ff' : 'transparent',
                  borderLeft: selectedEndpoint === ep ? '3px solid var(--accent)' : '3px solid transparent'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: ep.method === 'GET' ? '#15803d' : '#2563eb',
                    background: ep.method === 'GET' ? '#dcfce7' : '#dbeafe',
                    padding: '2px 6px',
                    borderRadius: 4
                  }}>
                    {ep.method}
                  </span>
                  <code style={{ fontSize: '0.85rem' }}>{ep.path}</code>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 4 }}>
                  {ep.summary}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel" style={{ margin: 0 }}>
          <h3 style={{ margin: '0 0 0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              color: selectedEndpoint.method === 'GET' ? '#15803d' : '#2563eb',
              background: selectedEndpoint.method === 'GET' ? '#dcfce7' : '#dbeafe',
              padding: '2px 8px',
              borderRadius: 4
            }}>
              {selectedEndpoint.method}
            </span>
            <code>{selectedEndpoint.path}</code>
          </h3>
          <p style={{ margin: '0.5rem 0', color: '#475569', fontSize: '0.92rem' }}>
            {selectedEndpoint.summary}
          </p>

          <div style={{ marginTop: '1rem', fontSize: '0.88rem' }}>
            <strong>Headers sent:</strong>
            <ul style={{ margin: '0.35rem 0', paddingLeft: '1.25rem', color: '#64748b' }}>
              <li><code>X-Tenant: {activeTenant}</code></li>
              {selectedEndpoint.authRequired && (
                <li><code>Authorization: Bearer {currentUser?.token ? 'jwt_token_active' : 'anonymous'}</code></li>
              )}
            </ul>
          </div>

          {selectedEndpoint.sampleBody && (
            <div style={{ marginTop: '0.75rem' }}>
              <strong>Request Body:</strong>
              <pre style={{ background: '#1e293b', color: '#e2e8f0', padding: '0.75rem', borderRadius: 6, fontSize: '0.82rem', overflowX: 'auto' }}>
                {JSON.stringify(selectedEndpoint.sampleBody, null, 2)}
              </pre>
            </div>
          )}

          <div style={{ marginTop: '1rem' }}>
            <button className="btn btn-primary" onClick={handleExecute} disabled={executing}>
              {executing ? 'Executing…' : 'Execute Request'}
            </button>
          </div>

          {responseOutput && (
            <div style={{ marginTop: '1.25rem' }}>
              <strong>Response (JSON):</strong>
              <pre style={{ background: '#0f172a', color: '#38bdf8', padding: '0.75rem', borderRadius: 6, fontSize: '0.82rem', maxHeight: 240, overflowY: 'auto' }}>
                {responseOutput}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
