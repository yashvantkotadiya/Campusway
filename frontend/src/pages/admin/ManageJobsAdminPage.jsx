import React, { useState, useEffect } from 'react';
import { Search, Briefcase, Building, MapPin, AlertTriangle } from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

export const ManageJobsAdminPage = () => {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [togglingId, setTogglingId] = useState(null);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminJobs({ status: statusFilter, search: searchTerm });
      if (res.success) {
        setJobs(res.data);
      }
    } catch (err) {
      showToast(err.message || 'Error fetching jobs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [statusFilter]);

  const handleToggleJob = async (job) => {
    const newStatus = job.status === 'active' ? 'closed' : 'active';
    try {
      setTogglingId(job._id);
      await api.toggleJobStatusAdmin(job._id, newStatus);
      showToast(`Job listing updated to '${newStatus}' by administrator moderation.`, 'success');
      fetchJobs();
    } catch (err) {
      showToast(err.message || 'Failed to update job status', 'error');
    } finally {
      setTogglingId(null);
    }
  };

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
        <div style={{ display: 'flex', gap: '8px' }}>
          {['all', 'active', 'closed'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-ghost'}`}
              style={{ fontSize: '11px', textTransform: 'capitalize' }}
            >
              {st === 'all' ? 'All Listings' : st}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); fetchJobs(); }} style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="Search role or company..."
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
      ) : jobs.length === 0 ? (
        <EmptyState title="No jobs found" description="No jobs match the current admin search or status criteria." />
      ) : (
        <div className="card" style={{ padding: '0', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 'var(--text-sm)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-subtle)' }}>
                <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 'var(--text-xs)', textTransform: 'uppercase' }}>Position & Company</th>
                <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 'var(--text-xs)', textTransform: 'uppercase' }}>Recruiter Email</th>
                <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 'var(--text-xs)', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 'var(--text-xs)', textTransform: 'uppercase' }}>Applicants</th>
                <th style={{ padding: '12px 16px', fontWeight: 700, fontSize: 'var(--text-xs)', textTransform: 'uppercase', textAlign: 'right' }}>Moderation Action</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => {
                const isActive = job.status === 'active';
                return (
                  <tr key={job._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>{job.title}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                        {job.company} • {job.location} ({job.employmentType})
                      </div>
                    </td>

                    <td style={{ padding: '14px 16px', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                      {job.recruiter?.email || 'N/A'}
                    </td>

                    <td style={{ padding: '14px 16px' }}>
                      <Badge variant={isActive ? 'accepted' : 'default'}>
                        {isActive ? '● Active' : '● Closed'}
                      </Badge>
                    </td>

                    <td style={{ padding: '14px 16px', fontWeight: 600 }}>
                      {job.applicationsCount || 0}
                    </td>

                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <button
                        onClick={() => handleToggleJob(job)}
                        disabled={togglingId === job._id}
                        className={`btn btn-sm ${isActive ? 'btn-ghost' : 'btn-outline'}`}
                        style={{
                          fontSize: '11px',
                          color: isActive ? 'var(--color-danger)' : 'var(--color-success)',
                          borderColor: isActive ? 'transparent' : 'var(--color-success)'
                        }}
                      >
                        {isActive ? 'Force Close' : 'Reactivate'}
                      </button>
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
