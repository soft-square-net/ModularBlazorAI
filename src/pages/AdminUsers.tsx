import React, { useState, useEffect } from 'react';

interface UserItem {
  id: string;
  userName: string;
  email: string;
  role: string;
  isActive: boolean;
  tenantId: string;
}

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newRole, setNewRole] = useState('user');
  const [newTenant, setNewTenant] = useState('root');

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/v1/identity/users');
      const data = await res.json();
      setUsers(data.data || []);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim()) return;

    try {
      const res = await fetch('/api/v1/identity/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: newUserName.trim(),
          email: `${newUserName.trim()}@example.com`,
          role: newRole,
          tenantId: newTenant
        })
      });
      if (res.ok) {
        setNewUserName('');
        setShowAddModal(false);
        fetchUsers();
      }
    } catch (err) {
      console.error('Error registering user:', err);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ margin: 0 }}>Users</h1>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          + Register User
        </button>
      </div>

      <p className="hint">
        Identity, role assignments, and tenant data from <code>Auth.Infrastructure</code> and <code>AuthDbContext</code>.
      </p>

      {showAddModal && (
        <div className="panel" style={{ maxWidth: 500, margin: '1rem 0' }}>
          <h3 style={{ margin: '0 0 1rem' }}>Add New User</h3>
          <form onSubmit={handleAddUser}>
            <div>
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: 4 }}>User Name:</label>
              <input
                type="text"
                value={newUserName}
                onChange={e => setNewUserName(e.target.value)}
                style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border)', borderRadius: 6 }}
                required
              />
            </div>
            <div style={{ marginTop: '0.75rem' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: 4 }}>Role:</label>
              <select
                value={newRole}
                onChange={e => setNewRole(e.target.value)}
                style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border)', borderRadius: 6, background: '#fff' }}
              >
                <option value="user">User (Basic)</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
            <div style={{ marginTop: '0.75rem' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', marginBottom: 4 }}>Tenant:</label>
              <select
                value={newTenant}
                onChange={e => setNewTenant(e.target.value)}
                style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border)', borderRadius: 6, background: '#fff' }}
              >
                <option value="root">root</option>
                <option value="tenant-alpha">tenant-alpha</option>
                <option value="tenant-beta">tenant-beta</option>
              </select>
            </div>
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
              <button type="submit" className="btn btn-primary btn-sm">Save</button>
              <button type="button" className="btn btn-sm" onClick={() => setShowAddModal(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="route-loading"><span className="spinner"></span> Loading users…</div>
      ) : (
        <table className="modules">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Tenant</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td><strong>{u.userName}</strong></td>
                <td><small>{u.email}</small></td>
                <td>
                  <span className={`badge ${u.role === 'admin' ? 'badge-pill' : 'badge-off'}`}>
                    {u.role}
                  </span>
                </td>
                <td><code>{u.tenantId}</code></td>
                <td>
                  <span className={`badge ${u.isActive ? 'badge-on' : 'badge-off'}`}>
                    {u.isActive ? 'Active' : 'Disabled'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};
