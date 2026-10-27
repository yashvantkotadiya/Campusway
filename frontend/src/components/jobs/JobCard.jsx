import React, { useState } from 'react';
import {
  MapPin,
  Building,
  Briefcase,
  Bookmark,
  Calendar,
  CheckCircle,
  Clock
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

export const JobCard = ({ job, onSelect, initialSaved = false, onSaveToggled }) => {
  const { isAuthenticated, isStudent } = useAuth();
  const { showToast } = useToast();
  const [isSaved, setIsSaved] = useState(initialSaved);
  const [saving, setSaving] = useState(false);

  const formatSalary = () => {
    if (!job.salaryMin && !job.salaryMax) return 'Competitive';
    const currency = job.salaryCurrency === 'INR' ? '₹' : '$';
    if (job.employmentType === 'Internship') {
      return `${currency}${job.salaryMin?.toLocaleString()} - ${currency}${job.salaryMax?.toLocaleString()} / mo`;
    }
    return `${currency}${(job.salaryMin / 100000).toFixed(1)}L - ${currency}${(job.salaryMax / 100000).toFixed(1)}L / yr`;
  };

  const handleBookmark = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      showToast('Please sign in as a student to save jobs.', 'info');
      return;
    }
    if (!isStudent) {
      showToast('Only students can bookmark job listings.', 'info');
      return;
    }

    try {
      setSaving(true);
      const res = await api.toggleSaveJob(job._id);
      setIsSaved(res.data.isSaved);
      showToast(res.message, 'success');
      if (onSaveToggled) onSaveToggled(job._id, res.data.isSaved);
    } catch (err) {
      showToast(err.message || 'Failed to update bookmark', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="card card-interactive"
      onClick={() => onSelect(job)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative'
      }}
    >
      <div>
        {/* Top Header: Company & Bookmark */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '8px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-secondary)', fontSize: 'var(--text-xs)', fontWeight: 600 }}>
              <Building size={14} />
              <span>{job.company}</span>
              <CheckCircle size={12} color="var(--color-accent)" title="Verified Recruiter" />
            </div>
            <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, marginTop: '4px', color: 'var(--color-text-primary)' }}>
              {job.title}
            </h3>
          </div>

          <button
            onClick={handleBookmark}
            disabled={saving}
            aria-label={isSaved ? 'Remove bookmark' : 'Bookmark job'}
            style={{
              padding: '8px',
              borderRadius: '6px',
              backgroundColor: isSaved ? 'var(--color-accent-subtle)' : 'var(--color-surface-subtle)',
              color: isSaved ? 'var(--color-accent)' : 'var(--color-text-muted)',
              transition: 'all var(--transition-fast)'
            }}
          >
            <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Location & Metadata */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <MapPin size={13} />
            {job.location} ({job.workplaceType})
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Briefcase size={13} />
            {job.employmentType}
          </span>
          <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>
            {formatSalary()}
          </span>
        </div>

        {/* Skills Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
          {job.skillsRequired?.slice(0, 4).map((skill, i) => (
            <span key={i} className="badge badge-default">
              {skill}
            </span>
          ))}
          {job.skillsRequired?.length > 4 && (
            <span className="badge badge-default" style={{ opacity: 0.7 }}>
              +{job.skillsRequired.length - 4} more
            </span>
          )}
        </div>
      </div>

      {/* Card Footer */}
      <div
        style={{
          borderTop: '1px solid var(--color-border)',
          paddingTop: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 'var(--text-xs)',
          color: 'var(--color-text-muted)'
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Clock size={12} />
          {job.vacancies > 1 ? `${job.vacancies} vacancies` : '1 vacancy'}
        </span>
        <span style={{ color: 'var(--color-accent)', fontWeight: 600 }}>
          View Details →
        </span>
      </div>
    </div>
  );
};
