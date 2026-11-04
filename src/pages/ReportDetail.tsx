import React from 'react';
import { useParams, Link } from 'react-router-dom';

export const ReportDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div>
      <h1>Report #{id}</h1>
      <p>
        A nested route in the same module (<code>/reports/{id}</code>).
      </p>

      <div className="panel" style={{ maxWidth: 650 }}>
        <h3 style={{ margin: '0 0 1rem' }}>Generated Data Metrics</h3>
        <table className="modules">
          <tbody>
            <tr>
              <td><strong>Report Identifier:</strong></td>
              <td>REP-{id}</td>
            </tr>
            <tr>
              <td><strong>Status:</strong></td>
              <td><span className="badge badge-on">Finalized</span></td>
            </tr>
            <tr>
              <td><strong>Package Provider:</strong></td>
              <td>soft.square.net.Module.Reports.1.0.0.nupkg</td>
            </tr>
            <tr>
              <td><strong>Static Asset:</strong></td>
              <td>reports.css (scoped from staticwebassets)</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p style={{ marginTop: '1.5rem' }}>
        <Link to="/reports" className="btn btn-sm">
          &larr; All reports
        </Link>
      </p>
    </div>
  );
};
