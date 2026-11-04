import React, { useState, useEffect } from 'react';

interface ModulePackage {
  id: string;
  name: string;
  version: string;
  target: 'Client' | 'Host';
  kind: 'dll' | 'nupkg';
  enabled: boolean;
  routePrefixes?: string[];
  layout?: string;
  rebuildRequired?: boolean;
}

export const AdminPackages: React.FC = () => {
  const [packages, setPackages] = useState<ModulePackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [restarting, setRestarting] = useState(false);

  const fetchPackages = async () => {
    try {
      const res = await fetch('/api/v1/modules/packages');
      const data = await res.json();
      setPackages(data || []);
    } catch (err) {
      console.error('Failed to load packages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const togglePackage = async (id: string, currentlyEnabled: boolean) => {
    try {
      await fetch(`/api/v1/modules/packages/${id}/enabled`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !currentlyEnabled })
      });
      fetchPackages();
    } catch (err) {
      console.error('Failed to toggle package:', err);
    }
  };

  const handleRestart = () => {
    setRestarting(true);
    setTimeout(() => {
      setRestarting(false);
      fetchPackages();
    }, 1200);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ margin: 0 }}>Module Store & Catalog</h1>
        <button
          className="btn btn-primary"
          disabled={restarting}
          onClick={handleRestart}
        >
          {restarting ? 'Rebuilding and Applying…' : 'Apply Changes (Rebuild)'}
        </button>
      </div>

      <p className="hint">
        Module Store repository managing both host-compiled API modules and client runtime-injected WebAssembly assemblies (.dll/.nupkg).
      </p>

      {loading ? (
        <div className="route-loading"><span className="spinner"></span> Loading package catalog…</div>
      ) : (
        <table className="modules">
          <thead>
            <tr>
              <th>Package ID</th>
              <th>Target</th>
              <th>Kind</th>
              <th>Version</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Toggle</th>
            </tr>
          </thead>
          <tbody>
            {packages.map(pkg => (
              <tr key={pkg.id}>
                <td>
                  <strong>{pkg.id}</strong>
                  <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{pkg.name}</div>
                </td>
                <td>
                  <span className={`badge ${pkg.target === 'Host' ? 'badge-pill' : 'badge-off'}`}>
                    {pkg.target}
                  </span>
                </td>
                <td><code>{pkg.kind}</code></td>
                <td>{pkg.version}</td>
                <td>
                  <span className={`badge ${pkg.enabled ? 'badge-on' : 'badge-off'}`}>
                    {pkg.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                  {pkg.rebuildRequired && (
                    <small style={{ color: '#d97706', marginLeft: 6 }}>*Rebuild pending</small>
                  )}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    className={`btn btn-sm ${pkg.enabled ? 'btn-danger' : 'btn-primary'}`}
                    onClick={() => togglePackage(pkg.id, pkg.enabled)}
                  >
                    {pkg.enabled ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};
