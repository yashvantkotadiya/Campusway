import React, { useState, useEffect } from 'react';
import { Search, UserCheck, UserX, Shield, Mail, Calendar } from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

export const ManageUsersPage = () => {
  const { user: currentAdmin } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [togglingId, setTogglingId] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminUsers({ role: roleFilter, search: searchTerm });
      if (res.success) {
        setUsers(res.data);
      }
    } catch (err) {
      showToast(err.message || 'Error fetching users', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleToggleStatus = async (user) => {
    if (user._id === currentAdmin.id) {
      showToast('Security constraint: You cannot suspend your own administrative account.', 'error');
      return;
    }

    const actionName = user.isActive ? 'suspend' : 'activate';
    if (!window.confirm(`Are you sure you want to ${actionName} account ${user.email}?`)) {
      return;
    }

    try {
      setTogglingId(user._id);
      const res = await api.toggleUserStatus(user._id);
      showToast(res.message, 'success');
      fetchUsers();
    } catch (err) {
      showToast(err.message || 'Failed to update user status', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div>
      {/* Search & Filter Bar */}
      <div
        className="card"
        style={{
          padding: '16px 20px',
          marginBottom: '24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px'
        }}
      >
        <div style={{ display: 'flex', gap: '8px' }}>
          {['all', 'student', 'recruiter', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`btn btn-sm ${roleFilter === r ? 'btn-primary' : 'btn-ghost'}`}
              style={{ fontSize: '11px', textTransform: 'capitalize' }}
            >
              {r === 'all' ? 'All Roles' : `${r}s`}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); fetchUsers(); }} style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="Search by email..."
            className="form-input"
            style={{ padding: '6px 12px', fontSize: 'var(--text-xs)', width: '220px' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="btn btn-outline btn-sm">
            <Search size={14} />
          </button>
        </form>
      </div>

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : users.length === 0 ? (
        <EmptyState title="No users found" description="No user accounts match the current filter criteria." />
      ) : (
        <div className="card" style={{ padding: '0', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 'var(--text-sm)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-subtle)' }}>
                <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 'var(--text-xs)', textTransform: 'uppercase' }}>User / Identity</th>
                <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 'var(--text-xs)', textTransform: 'uppercase' }}>Role</th>
                <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 'var(--text-xs)', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 'var(--text-xs)', textTransform: 'uppercase' }}>Joined Date</th>
                <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 'var(--text-xs)', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const isCurrent = u._id === currentAdmin.id;
                return (
                  <tr key={u._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>
                        {u.profile?.fullName || u.email.split('@')[0]}
                        {isCurrent && <span style={{ color: 'var(--color-accent)', marginLeft: '6px' }}>(You)</span>}
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>{u.email}</div>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <span className="badge badge-default" style={{ textTransform: 'capitalize' }}>
                        {u.role}
                      </span>
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <Badge variant={u.isActive ? 'accepted' : 'rejected'}>
                        {u.isActive ? '● Active' : '● Suspended'}
                      </Badge>
                    </td>

                    <td style={{ padding: '14px 16px', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      {!isCurrent && (
                        <button
                          onClick={() => handleToggleStatus(u)}
                          disabled={togglingId === u._id}
                          className={`btn btn-sm ${u.isActive ? 'btn-ghost' : 'btn-outline'}`}
                          style={{
                            fontSize: '11px',
                            color: u.isActive ? 'var(--color-danger)' : 'var(--color-success)',
                            borderColor: u.isActive ? 'transparent' : 'var(--color-success)'
                          }}
                        >
                          {u.isActive ? 'Suspend' : 'Reactivate'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
