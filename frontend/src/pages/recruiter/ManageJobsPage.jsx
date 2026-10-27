import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Edit,
  Trash2,
  Calendar,
  MapPin,
  Clock,
  Briefcase,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

export const ManageJobsPage = ({ jobs, onRefresh, onEditJob }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [togglingId, setTogglingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const handleToggleStatus = async (job) => {
    const newStatus = job.status === 'active' ? 'closed' : 'active';
    try {
      setTogglingId(job._id);
      await api.updateJob(job._id, { status: newStatus });
      showToast(`Job listing is now marked as ${newStatus}.`, 'success');
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to update job status', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job listing? Associated applications will remain for audit records.')) {
      return;
    }

    try {
      setDeletingId(jobId);
      await api.deleteJob(jobId);
      showToast('Job listing deleted successfully.', 'success');
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to delete job', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  if (!jobs || jobs.length === 0) {
    return (
      <EmptyState
        icon={Briefcase}
        title="No jobs posted yet"
        description="Create your first early-career or internship listing to start receiving candidate applications from universities."
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {jobs.map((job) => {
        const isActive = job.status === 'active';

        return (
          <div
            key={job._id}
            className="card"
            style={{
              padding: '24px',
              opacity: isActive ? 1 : 0.75,
              transition: 'opacity var(--transition-fast)'
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '16px',
                marginBottom: '12px'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 800 }}>
                    {job.title}
                  </h3>
                  <Badge variant={isActive ? 'accepted' : 'default'} style={{ fontSize: '11px' }}>
                    {isActive ? '● Active' : '● Closed'}
                  </Badge>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: '6px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={13} /> {job.location} ({job.workplaceType})
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Briefcase size={13} /> {job.employmentType}
                  </span>
                  <span>{job.department}</span>
                  <span>{job.vacancies} vacancies</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => navigate(`/recruiter/jobs/${job._id}/applicants`)}
                  className="btn btn-accent btn-sm"
                  style={{ fontWeight: 700, gap: '6px' }}
                >
                  <Users size={15} />
                  <span>View Applicants ({job.applicationsCount || 0})</span>
                </button>

                <button
                  onClick={() => onEditJob(job)}
                  className="btn btn-outline btn-sm"
                  title="Edit Job"
                >
                  <Edit size={14} />
                  <span>Edit</span>
                </button>

                <button
                  onClick={() => handleToggleStatus(job)}
                  disabled={togglingId === job._id}
                  className="btn btn-outline btn-sm"
                  title={isActive ? 'Close Job' : 'Reactivate Job'}
                >
                  {isActive ? 'Close Listing' : 'Reactivate'}
                </button>

                <button
                  onClick={() => handleDelete(job._id)}
                  disabled={deletingId === job._id}
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--color-danger)' }}
                  title="Delete Job"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            {/* Skills & Deadline */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', borderTop: '1px solid var(--color-border)', paddingTop: '12px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {job.skillsRequired?.map((skill, i) => (
                  <span key={i} className="badge badge-default" style={{ fontSize: '11px' }}>
                    {skill}
                  </span>
                ))}
              </div>

              {job.deadline && (
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Clock size={12} /> Deadline: {new Date(job.deadline).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
