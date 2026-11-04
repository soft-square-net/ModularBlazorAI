import React, { ReactNode } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useModules } from '../context/ModuleContext';

export const AdminLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser, activeTenant } = useModules();

  return (
    <div className="shell-admin">
      <header className="topbar">
        <span className="brand">Admin console</span>
        <nav>
          <NavLink to="/admin" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Overview
          </NavLink>
          <NavLink to="/admin/users" className={({ isActive }) => (isActive ? 'active' : '')}>
            Users
          </NavLink>
          <NavLink to="/admin/tenants" className={({ isActive }) => (isActive ? 'active' : '')}>
            Tenants
          </NavLink>
          <NavLink to="/admin/packages" className={({ isActive }) => (isActive ? 'active' : '')}>
            Module Store
          </NavLink>
        </nav>
        <Link to="/" className="back-link">
          &larr; Back to app
        </Link>
        <small style={{ color: '#e5d3f0' }}>
          {currentUser?.userName} ({activeTenant})
        </small>
      </header>

      <main className="shell-main">{children}</main>
    </div>
  );
};
