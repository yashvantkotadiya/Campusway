import React, { useState } from 'react';
import { Bookmark, Building, MapPin, Briefcase, Trash2 } from 'lucide-react';
import { EmptyState } from '../../components/common/EmptyState';
import { ApplyModal } from '../../components/jobs/ApplyModal';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

export const SavedJobsPage = ({ savedJobs, onRefresh }) => {
  const { showToast } = useToast();
  const [applyingJob, setApplyingJob] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  const handleRemove = async (jobId) => {
    try {
      setRemovingId(jobId);
      await api.toggleSaveJob(jobId);
      showToast('Job removed from bookmarks.', 'success');
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to remove bookmark', 'error');
    } finally {
      setRemovingId(null);
    }
  };

  if (!savedJobs || savedJobs.length === 0) {
    return (
      <EmptyState
        icon={Bookmark}
        title="No saved positions yet"
        description="Save interesting internships and job openings while browsing so you can review and apply to them later."
        actionLabel="Explore Jobs"
        onAction={() => window.location.href = '/jobs'}
      />
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
      {savedJobs.map((job) => (
        <div
          key={job._id}
          className="card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '8px' }}>
              <div>
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                  {job.company}
                </span>
                <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, marginTop: '2px' }}>
                  {job.title}
                </h3>
              </div>
              <button
                onClick={() => handleRemove(job._id)}
                disabled={removingId === job._id}
                title="Remove Bookmark"
                className="btn btn-ghost btn-sm"
                style={{ padding: '6px', color: 'var(--color-danger)' }}
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={12} /> {job.location}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Briefcase size={12} /> {job.employmentType}
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
              {job.skillsRequired?.slice(0, 3).map((skill, i) => (
                <span key={i} className="badge badge-default">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={() => setApplyingJob(job)}
              className="btn btn-accent btn-sm"
            >
              Apply to Role →
            </button>
          </div>
        </div>
      ))}

      {applyingJob && (
        <ApplyModal
          job={applyingJob}
          onClose={() => setApplyingJob(null)}
          onSuccess={() => {
            showToast('Application submitted successfully!', 'success');
            onRefresh();
          }}
        />
      )}
    </div>
  );
};
