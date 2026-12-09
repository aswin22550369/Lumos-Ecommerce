
import { useEffect, useState } from 'react';
import { apiRequest } from './utils/api';

function AdminUsers({ onClose }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = async () => {
    try {
      setError('');
      const data = await apiRequest('/users');
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const updateRole = async (userId, role) => {
    try {
      await apiRequest(`/users/${userId}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role }),
      });

      await loadUsers();
      alert('User role updated successfully!');
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      await apiRequest(`/users/${userId}`, {
        method: 'DELETE',
      });

      await loadUsers();
      alert('User deleted successfully!');
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1">
      <div className="modal-dialog modal-dialog-centered modal-xl modal-dialog-scrollable">
        <div className="modal-content">

          <div className="modal-header">
            <h5 className="fw-bold">Admin - Manage Users</h5>
            <button className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">

            {loading ? (
              <div className="text-center py-4">
                <div className="spinner-border"></div>
                <p className="mt-2">Loading users...</p>
              </div>
            ) : error ? (
              <div className="alert alert-danger">{error}</div>
            ) : users.length === 0 ? (
              <p className="text-center py-4">No users found.</p>
            ) : (
              <>
                <p className="text-muted">
                  Total registered accounts: {users.length}
                </p>

                {users.map((account) => (
                  <div
                    key={account._id}
                    className="border rounded p-3 mb-3 d-flex align-items-center justify-content-between flex-wrap gap-3"
                  >
                    <div>
                      <strong>{account.name}</strong>
                      <div className="text-muted small">
                        {account.email}
                      </div>
                      <span className="badge bg-secondary mt-2">
                        {account.role}
                      </span>
                    </div>

                    <div className="d-flex gap-2 align-items-center flex-wrap">
                      <select
                        className="form-select"
                        style={{ width: '160px' }}
                        value={account.role}
                        onChange={(e) =>
                          updateRole(account._id, e.target.value)
                        }
                      >
                        <option value="user">Customer</option>
                        <option value="salesperson">Salesperson</option>
                        <option value="admin">Admin</option>
                      </select>

                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => deleteUser(account._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}

          </div>

          <div className="modal-footer">
            <button className="btn btn-dark" onClick={onClose}>
              Close
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default AdminUsers;
