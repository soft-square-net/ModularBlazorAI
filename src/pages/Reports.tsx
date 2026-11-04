import React from 'react';
import { Link } from 'react-router-dom';

interface Report {
  id: number;
  title: string;
  summary: string;
  category: string;
  generatedDate: string;
}

const reportsData: Report[] = [
  { id: 1, title: 'Monthly revenue', summary: 'Totals by region and sales channels', category: 'Finance', generatedDate: 'Nov 2026' },
  { id: 2, title: 'Support load', summary: 'Tickets per agent, response SLA and resolution time', category: 'Operations', generatedDate: 'Nov 2026' },
  { id: 3, title: 'Release health', summary: 'Deploys, canary verification, and rollbacks count', category: 'DevOps', generatedDate: 'Nov 2026' },
  { id: 4, title: 'Tenant resource utilization', summary: 'Storage, compute quota, and database I/O by tenant', category: 'Platform', generatedDate: 'Nov 2026' }
];

export const Reports: React.FC = () => {
  return (
    <div>
      <h1>Reports</h1>
      <p>
        This module was installed from a <code>.nupkg</code>; its stylesheet (<code>reports.css</code>) came out of the package too.
      </p>

      <div className="reports-grid">
        {reportsData.map(r => (
          <Link key={r.id} className="report-card" to={`/reports/${r.id}`}>
            <strong>{r.title}</strong>
            <small>{r.summary}</small>
            <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748b' }}>
              <span>{r.category}</span>
              <span>{r.generatedDate}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
