import React from 'react';
import { Link } from 'react-router-dom';
import { useModules } from '../context/ModuleContext';

export const AdminHome: React.FC = () => {
  const { isLoaded } = useModules();

  return (
    <div>
      <h1>Admin overview</h1>
      <p>
        This page uses the <code>admin</code> layout. That layout lives in <code>Layouts.Admin.dll</code>,
        which was pulled in as a dependency of this module because the manifest lists it under
        <code>dependencies</code>.
      </p>

      <div className="cards">
        <div className="card-tile">
          <small>Active Tenants</small>
          <div className="value">3</div>
        </div>
        <div className="card-tile">
          <small>Host Modules</small>
          <div className="value">3</div>
        </div>
        <div className="card-tile">
          <small>Client Modules</small>
          <div className="value">4</div>
        </div>
        <div className="card-tile">
          <small>Elsa Workflows</small>
          <div className="value">Active</div>
        </div>
      </div>

      <div className="panel">
        <h3 style={{ margin: '0 0 1rem' }}>Dependency Resolution Check</h3>
        <table className="modules">
          <thead>
            <tr>
              <th>Component / Layer</th>
              <th>Origin</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Module.Admin</td>
              <td>soft.square.net.Module.Admin.dll</td>
              <td>
                <span className={`badge ${isLoaded('Module.Admin') ? 'badge-on' : 'badge-off'}`}>
                  {isLoaded('Module.Admin') ? 'Active' : 'Unloaded'}
                </span>
              </td>
            </tr>
            <tr>
              <td>Layouts.Admin</td>
              <td>soft.square.net.Layouts.Admin.dll (Dependency)</td>
              <td>
                <span className={`badge ${isLoaded('Layouts.Admin') ? 'badge-on' : 'badge-off'}`}>
                  {isLoaded('Layouts.Admin') ? 'Resolved & Applied' : 'Pending'}
                </span>
              </td>
            </tr>
            <tr>
              <td>Elsa V3 Engine</td>
              <td>Host.ElsaWorkflows (API Integration)</td>
              <td><span className="badge badge-on">Online</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem' }}>
        <Link to="/admin/users" className="btn btn-primary">
          Manage Users
        </Link>
        <Link to="/admin/tenants" className="btn">
          Manage Tenants
        </Link>
        <Link to="/admin/packages" className="btn">
          Module Store
        </Link>
      </div>
    </div>
  );
};
