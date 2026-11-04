import React, { useState } from 'react';
import { useModules } from '../context/ModuleContext';

export const Dashboard: React.FC = () => {
  const { currentUser } = useModules();
  const [tickets, setTickets] = useState(7);

  return (
    <div>
      <h1>Dashboard</h1>
      <p>
        Hello <strong>{currentUser?.userName}</strong>. This page comes from <code>Module.Dashboard.dll</code>, downloaded the first time you opened it.
      </p>

      <div className="cards">
        <div className="card-tile">
          <small>Open tickets</small>
          <div className="value">{tickets}</div>
        </div>
        <div className="card-tile">
          <small>Deploys this week</small>
          <div className="value">12</div>
        </div>
        <div className="card-tile">
          <small>Uptime</small>
          <div className="value">99.98%</div>
        </div>
      </div>

      <p>
        <button className="btn btn-primary" onClick={() => setTickets(t => t + 1)}>
          Add ticket
        </button>
      </p>

      <div className="panel" style={{ marginTop: '2rem' }}>
        <h3 style={{ margin: '0 0 0.5rem' }}>Module Runtime Architecture</h3>
        <p className="hint" style={{ margin: 0 }}>
          This component was loaded through the dynamic module router when navigating to <code>/dashboard</code>.
          Assemblies and layouts are mapped via <code>ModuleDescriptor</code> metadata.
        </p>
      </div>
    </div>
  );
};
