import React, { useEffect } from 'react';
import {
  X,
  MapPin,
  Building,
  Briefcase,
  DollarSign,
  Calendar,
  CheckCircle,
  ExternalLink,
  Users
} from 'lucide-react';
import { Badge } from '../common/Badge';

export const JobDetailModal = ({ job, companyProfile, onClose, onApply }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!job) return null;

  const formatSalary = () => {
    if (!job.salaryMin && !job.salaryMax) return 'Competitive compensation';
    const currency = job.salaryCurrency === 'INR' ? '₹' : '$';
    if (job.employmentType === 'Internship') {
      return `${currency}${job.salaryMin?.toLocaleString()} - ${currency}${job.salaryMax?.toLocaleString()} per month`;
    }
    return `${currency}${(job.salaryMin / 100000).toFixed(1)} Lakhs - ${currency}${(job.salaryMax / 100000).toFixed(1)} Lakhs per annum`;
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '750px' }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            padding: '6px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-surface-subtle)',
            color: 'var(--color-text-secondary)',
            cursor: 'pointer'
          }}
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-accent)', fontWeight: 600, fontSize: 'var(--text-sm)', marginBottom: '6px' }}>
            <Building size={16} />
            <span>{job.company}</span>
            <CheckCircle size={14} />
          </div>
          <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: 'var(--color-text-primary)', marginBottom: '12px' }}>
            {job.title}
          </h2>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={15} /> {job.location} ({job.workplaceType})
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Briefcase size={15} /> {job.employmentType}
            </span>
            <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>
              {formatSalary()}
            </span>
          </div>
        </div>

        {/* Action Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px',
            backgroundColor: 'var(--color-surface-subtle)',
            borderRadius: 'var(--radius-md)',
            marginBottom: '24px'
          }}
        >
          <div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Department</span>
            <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{job.department || 'Engineering'}</div>
          </div>
          <div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Experience</span>
            <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{job.experienceLevel}</div>
          </div>
          <div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Vacancies</span>
            <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{job.vacancies} open</div>
          </div>
          <button
            onClick={() => onApply(job)}
            className="btn btn-accent btn-md"
            style={{ fontWeight: 700 }}
          >
            Apply Now
          </button>
        </div>

        {/* Description */}
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '8px' }}>
            About the Role
          </h3>
          <p style={{ fontSize: 'var(--text-sm)', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
            {job.description}
          </p>
        </div>

        {/* Responsibilities */}
        {job.responsibilities?.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '8px' }}>
              Key Responsibilities
            </h3>
            <ul style={{ paddingLeft: '20px', fontSize: 'var(--text-sm)', lineHeight: 1.7 }}>
              {job.responsibilities.map((item, idx) => (
                <li key={idx} style={{ marginBottom: '6px' }}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Requirements */}
        {job.requirements?.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '8px' }}>
              Candidate Requirements
            </h3>
            <ul style={{ paddingLeft: '20px', fontSize: 'var(--text-sm)', lineHeight: 1.7 }}>
              {job.requirements.map((item, idx) => (
                <li key={idx} style={{ marginBottom: '6px' }}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Benefits */}
        {job.benefits?.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '8px' }}>
              Perks & Benefits
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {job.benefits.map((b, idx) => (
                <span key={idx} className="badge badge-default" style={{ padding: '6px 12px' }}>
                  ✓ {b}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Skills Required */}
        {job.skillsRequired?.length > 0 && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '8px' }}>
              Required Technologies & Skills
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {job.skillsRequired.map((s, idx) => (
                <span key={idx} className="badge badge-terracotta" style={{ padding: '6px 12px' }}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Company Overview */}
        {companyProfile && (
          <div
            style={{
              padding: '20px',
              backgroundColor: 'var(--color-surface-subtle)',
              borderRadius: 'var(--radius-lg)',
              marginTop: '32px'
            }}
          >
            <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 700, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              About {companyProfile.companyName}
            </h4>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.6, marginBottom: '12px' }}>
              {companyProfile.companyBio || 'Leading industry innovator hiring early-career university talent through Campusway.'}
            </p>
            {companyProfile.companyWebsite && (
              <a
                href={companyProfile.companyWebsite}
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: 'var(--text-xs)', color: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}
              >
                <span>Visit Company Website</span>
                <ExternalLink size={12} />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
