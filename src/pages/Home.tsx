import React from 'react';
import { Link } from 'react-router-dom';
import { useModules } from '../context/ModuleContext';

export const Home: React.FC = () => {
  const { catalog, isLoaded, currentUser, ensureLoaded, loadingModuleId, activeTenant, setActiveTenant } = useModules();

  return (
    <div>
      <h1>Modular Blazor</h1>

      {currentUser ? (
        <p>
          Signed in as <strong>{currentUser.userName}</strong> ({currentUser.role}). Open a module from the menu and watch its state change below.
        </p>
      ) : (
        <p>
          Core modules were loaded at startup. <Link to="/login">Sign in</Link> to receive your module list; the code itself downloads when you first open a module.
        </p>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem' }}>Module Catalog & Runtime State</h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
          <label htmlFor="tenant-select" style={{ color: 'var(--muted)', fontWeight: 500 }}>Active Tenant:</label>
          <select
            id="tenant-select"
            value={activeTenant}
            onChange={(e) => setActiveTenant(e.target.value)}
            style={{ padding: '0.35rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border)', background: '#fff' }}
          >
            <option value="root">root (Root Platform)</option>
            <option value="tenant-alpha">tenant-alpha (Alpha Corp)</option>
            <option value="tenant-beta">tenant-beta (Beta Global)</option>
          </select>
        </div>
      </div>

      <table className="modules">
        <thead>
          <tr>
            <th>Module</th>
            <th>Kind</th>
            <th>Strategy</th>
            <th>State</th>
            <th style={{ textAlign: 'right' }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {catalog.map(m => {
            const loaded = isLoaded(m.id);
            const isCurrentlyLoading = loadingModuleId === m.id;

            return (
              <tr key={m.id}>
                <td>
                  <strong>{m.id}</strong> <small>{m.version}</small>
                  {m.hidden && <small style={{ marginLeft: 6, fontStyle: 'italic' }}>(layout)</small>}
                </td>
                <td>
                  <code>{m.kind}</code>
                </td>
                <td>{m.loadOnStartup ? 'startup' : 'on navigation'}</td>
                <td>
                  <span className={`badge ${loaded ? 'badge-on' : 'badge-off'}`}>
                    {isCurrentlyLoading ? (
                      <>
                        <span className="spinner"></span> loading…
                      </>
                    ) : loaded ? (
                      'loaded'
                    ) : (
                      'not loaded'
                    )}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  {!loaded && !m.loadOnStartup && (
                    <button
                      className="btn btn-sm"
                      disabled={isCurrentlyLoading}
                      onClick={() => ensureLoaded(m.id)}
                    >
                      Pre-fetch assembly
                    </button>
                  )}
                  {loaded && (
                    <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Ready</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="panel" style={{ marginTop: '2rem' }}>
        <h3 style={{ margin: '0 0 0.5rem' }}>How Modular Blazor works</h3>
        <p className="hint" style={{ margin: 0, lineHeight: 1.6 }}>
          1. <strong>Startup:</strong> <code>modules/core.json</code> is queried; startup modules (default layout + auth layout & login page) are loaded.<br />
          2. <strong>Authentication:</strong> Upon login, user permissions determine metadata downloaded from <code>/api/me/modules</code>.<br />
          3. <strong>On Navigation:</strong> Assemblies (.dll) and packages (.nupkg) are dynamically downloaded on-demand when routes are requested, injecting layouts and component views.
        </p>
      </div>
    </div>
  );
};
