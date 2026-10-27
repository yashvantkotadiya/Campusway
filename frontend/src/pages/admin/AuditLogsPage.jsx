import React, { useState, useEffect } from 'react';
import { ShieldCheck, Calendar, Filter } from 'lucide-react';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

export const AuditLogsPage = () => {
  const { showToast } = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('all');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.getAuditLogs({ action: actionFilter, limit: 30 });
      if (res.success) {
        setLogs(res.data);
      }
    } catch (err) {
      showToast(err.message || 'Error fetching audit logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [actionFilter]);

  return (
    <div>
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={18} color="var(--color-accent)" />
          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>Filter Security Trail:</span>
        </div>

        <select
          className="form-select"
          style={{ width: 'auto', padding: '6px 12px', fontSize: 'var(--text-xs)' }}
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
        >
          <option value="all">All Security Actions</option>
          <option value="USER_LOGIN">User Logins (USER_LOGIN)</option>
          <option value="USER_REGISTER">Registrations (USER_REGISTER)</option>
          <option value="JOB_CREATE">Job Postings (JOB_CREATE)</option>
          <option value="APPLICATION_SUBMIT">Application Submissions (APPLICATION_SUBMIT)</option>
          <option value="APPLICATION_STATUS_CHANGE">Status Changes (APPLICATION_STATUS_CHANGE)</option>
          <option value="APPLICATION_WITHDRAW">Withdrawals (APPLICATION_WITHDRAW)</option>
          <option value="USER_STATUS_CHANGE">Account Moderation (USER_STATUS_CHANGE)</option>
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : logs.length === 0 ? (
        <EmptyState title="No audit logs recorded" description="No audit log entries match the selected filter." />
      ) : (
        <div className="card" style={{ padding: '0', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 'var(--text-xs)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-subtle)' }}>
                <th style={{ padding: '12px 16px', fontWeight: 700, textTransform: 'uppercase' }}>Timestamp</th>
                <th style={{ padding: '12px 16px', fontWeight: 700, textTransform: 'uppercase' }}>Action</th>
                <th style={{ padding: '12px 16px', fontWeight: 700, textTransform: 'uppercase' }}>User / Role</th>
                <th style={{ padding: '12px 16px', fontWeight: 700, textTransform: 'uppercase' }}>Target Entity</th>
                <th style={{ padding: '12px 16px', fontWeight: 700, textTransform: 'uppercase' }}>IP Address</th>
                <th style={{ padding: '12px 16px', fontWeight: 700, textTransform: 'uppercase' }}>Context Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                    {new Date(log.createdAt).toLocaleString()}
                  </td>

                  <td style={{ padding: '12px 16px' }}>
                    <span className="badge badge-default" style={{ fontWeight: 700, fontSize: '11px' }}>
                      {log.action}
                    </span>
                  </td>

                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 600 }}>{log.userEmail || 'Unauthenticated'}</div>
                    <span style={{ color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>
                      {log.userRole || 'Public'}
                    </span>
                  </td>

                  <td style={{ padding: '12px 16px', color: 'var(--color-text-secondary)' }}>
                    {log.entityType} ({log.entityId ? log.entityId.substring(log.entityId.length - 6) : 'N/A'})
                  </td>

                  <td style={{ padding: '12px 16px', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>
                    {log.ipAddress || '127.0.0.1'}
                  </td>

                  <td style={{ padding: '12px 16px', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--color-text-secondary)' }}>
                    {log.details ? JSON.stringify(log.details) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
