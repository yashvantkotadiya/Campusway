import React, { useState } from 'react';
import {
  Building,
  MapPin,
  Calendar,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Trash2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

export const MyApplicationsPage = ({ applications, onRefresh }) => {
  const { showToast } = useToast();
  const [withdrawingId, setWithdrawingId] = useState(null);
  const [expandedAppId, setExpandedAppId] = useState(null);

  const handleWithdraw = async (applicationId) => {
    if (!window.confirm('Are you sure you want to withdraw this application? This action cannot be undone.')) {
      return;
    }

    try {
      setWithdrawingId(applicationId);
      await api.withdrawApplication(applicationId);
      showToast('Application withdrawn successfully.', 'success');
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Failed to withdraw application', 'error');
    } finally {
      setWithdrawingId(null);
    }
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case 'applied': return 'applied';
      case 'reviewing': return 'reviewing';
      case 'shortlisted': return 'shortlisted';
      case 'interview': return 'interview';
      case 'accepted': return 'accepted';
      case 'rejected': return 'rejected';
      case 'withdrawn': return 'withdrawn';
      default: return 'default';
    }
  };

  if (!applications || applications.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No job applications submitted yet"
        description="You have not applied to any job openings yet. Explore verified campus openings and submit your first application!"
        actionLabel="Explore Jobs"
        onAction={() => window.location.href = '/jobs'}
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {applications.map((app) => {
        const canWithdraw = ['applied', 'reviewing'].includes(app.status);
        const isExpanded = expandedAppId === app._id;

        return (
          <div
            key={app._id}
            className="card"
            style={{ padding: '24px', transition: 'border-color var(--transition-fast)' }}
          >
            {/* Top row: Role, Company, Status Badge */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '12px',
                marginBottom: '12px'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-text-secondary)', fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                  <Building size={14} />
                  <span>{app.job?.company || 'Company'}</span>
                </div>
                <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, marginTop: '4px' }}>
                  {app.job?.title || 'Position'}
                </h3>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Badge variant={getStatusVariant(app.status)} style={{ padding: '6px 14px', fontSize: 'var(--text-xs)', textTransform: 'capitalize' }}>
                  ● {app.status}
                </Badge>

                {canWithdraw && (
                  <button
                    onClick={() => handleWithdraw(app._id)}
                    disabled={withdrawingId === app._id}
                    className="btn btn-ghost btn-sm"
                    style={{ color: 'var(--color-danger)', fontSize: 'var(--text-xs)' }}
                    title="Withdraw Application"
                  >
                    <Trash2 size={14} />
                    <span>{withdrawingId === app._id ? 'Withdrawing...' : 'Withdraw'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Application details */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={13} /> {app.job?.location || 'Remote'} ({app.job?.workplaceType || 'On-site'})
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={13} /> Submitted {new Date(app.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
              {app.resumeFilename && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-accent)' }}>
                  <FileText size={13} /> {app.resumeFilename}
                </span>
              )}
            </div>

            {/* Timeline Toggle */}
            <div
              style={{
                borderTop: '1px solid var(--color-border)',
                paddingTop: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <button
                onClick={() => setExpandedAppId(isExpanded ? null : app._id)}
                className="btn btn-ghost btn-sm"
                style={{ fontSize: 'var(--text-xs)', padding: '4px 8px', gap: '4px' }}
              >
                <span>{isExpanded ? 'Hide Status History' : 'View Status History & Timeline'}</span>
                {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>

              {app.recruiterNotes && (
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-olive)', fontWeight: 600 }}>
                  Recruiter Feedback Provided
                </span>
              )}
            </div>

            {/* Expanded Timeline History */}
            {isExpanded && (
              <div
                style={{
                  marginTop: '16px',
                  padding: '16px',
                  backgroundColor: 'var(--color-surface-subtle)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)'
                }}
              >
                <h4 style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
                  Recruitment Progression Trail
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {app.statusHistory?.map((step, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                      <div
                        style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--color-accent)',
                          marginTop: '4px',
                          flexShrink: 0
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 700, fontSize: 'var(--text-xs)', textTransform: 'capitalize' }}>
                            {step.status}
                          </span>
                          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                            {new Date(step.changedAt).toLocaleString()}
                          </span>
                        </div>
                        {step.note && (
                          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                            {step.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {app.coverLetter && (
                  <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid var(--color-border)' }}>
                    <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                      Your Cover Letter:
                    </span>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: '4px', fontStyle: 'italic' }}>
                      "{app.coverLetter}"
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
