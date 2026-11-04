import React, { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useModules } from '../context/ModuleContext';

export const DefaultLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { catalog, currentUser, logout, activeTenant, setActiveTenant } = useModules();
  const navigate = useNavigate();

  // Extract navigation items from non-hidden registered modules
  const navItems = catalog
    .filter(m => !m.hidden && m.nav)
    .flatMap(m => m.nav || [])
    .sort((a, b) => a.order - b.order);

  const handleSignOut = (e: React.MouseEvent) => {
    e.preventDefault();
    logout();
    navigate('/login');
  };

  return (
    <div className="shell-default">
      <aside className="shell-sidebar">
        <div>
          <NavLink className="brand" to="/">
            <span>Modular Blazor</span>
            <span className="brand-badge">WASM</span>
          </NavLink>
          <div className="tenant-badge" title="Resolved multi-tenant identifier">
            <span>Tenant:</span> <strong>{activeTenant}</strong>
          </div>
        </div>

        <nav>
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Home
          </NavLink>
          {navItems.map(item => (
            <NavLink
              key={item.href}
              to={`/${item.href}`}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              <span>{item.title}</span>
            </NavLink>
          ))}
          <NavLink to="/api-docs" className={({ isActive }) => (isActive ? 'active' : '')}>
            <span>API Explorer</span>
          </NavLink>
        </nav>

        <div className="shell-user">
          {currentUser ? (
            <div>
              <div style={{ fontWeight: 600 }}>
                {currentUser.userName} <small>({currentUser.role})</small>
              </div>
              <div style={{ marginTop: '0.35rem' }}>
                <a href="#signout" onClick={handleSignOut}>
                  Sign out
                </a>
              </div>
            </div>
          ) : (
            <div>
              <div>Guest</div>
              <div style={{ marginTop: '0.35rem' }}>
                <NavLink to="/login">Sign in</NavLink>
              </div>
            </div>
          )}
        </div>
      </aside>

      <main className="shell-main">{children}</main>
    </div>
  );
};
