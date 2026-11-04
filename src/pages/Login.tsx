import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useModules } from '../context/ModuleContext';

export const Login: React.FC = () => {
  const { login, activeTenant } = useModules();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [userName, setUserName] = useState('admin');
  const [password, setPassword] = useState('123Pa$$word!');
  const [tenant, setTenant] = useState(activeTenant || 'root');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);

    try {
      const success = await login(userName, password, tenant);
      if (success) {
        const returnUrl = searchParams.get('returnUrl');
        const safeUrl = returnUrl && !returnUrl.startsWith('/') && !returnUrl.includes(':')
          ? `/${returnUrl}`
          : '/';
        navigate(safeUrl);
      } else {
        setError('Enter a valid user name and password.');
      }
    } catch (err: any) {
      setError(`Could not load your modules: ${err.message || 'Network error'}`);
    } finally {
      setBusy(false);
    }
  };

  const handleFill = (user: string, role: string) => {
    setUserName(user);
    setPassword('123Pa$$word!');
  };

  return (
    <div>
      <h2 style={{ marginTop: 0 }}>Sign in</h2>
      <p className="hint">
        Demo: any user name and password works. Sign in as <code>admin</code> to receive the admin modules.
      </p>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => handleFill('admin', 'admin')}
        >
          Quick fill: admin
        </button>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => handleFill('alice', 'user')}
        >
          Quick fill: alice (user)
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="user">User name</label>
          <input
            id="user"
            value={userName}
            onChange={e => setUserName(e.target.value)}
            autoComplete="username"
            required
          />
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <div>
          <label htmlFor="tenant">Tenant</label>
          <input
            id="tenant"
            value={tenant}
            onChange={e => setTenant(e.target.value)}
            placeholder="root"
          />
        </div>

        {error && <p className="error-text">{error}</p>}

        <button type="submit" disabled={busy}>
          {busy ? (
            <>
              <span className="spinner"></span> Loading your modules…
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </form>
    </div>
  );
};
