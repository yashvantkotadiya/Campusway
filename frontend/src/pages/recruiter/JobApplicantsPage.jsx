import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  GraduationCap,
  FileText,
  Clock,
  Search,
  CheckCircle2,
  Calendar,
  ExternalLink,
  MessageSquare
} from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

export const JobApplicantsPage = () => {
  const { jobId } = useParams();
  const { showToast } = useToast();

  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Status update states per application
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState({});
  const [feedbackNotes, setFeedbackNotes] = useState({});

  const fetchApplicants = async () => {
    try {
      setLoading(true);
      const [jobRes, appsRes] = await Promise.all([
        api.getJobById(jobId),
        api.getJobApplications(jobId, { status: statusFilter, search: searchTerm })
      ]);

      if (jobRes.success) setJob(jobRes.data.job);
      if (appsRes.success) setApplications(appsRes.data);
    } catch (err) {
      showToast(err.message || 'Error fetching applicants', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicants();
  }, [jobId, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchApplicants();
  };

  const handleStatusUpdate = async (applicationId) => {
    const newStatus = selectedStatus[applicationId];
    const note = feedbackNotes[applicationId] || '';

    if (!newStatus) {
      showToast('Please select a new application status.', 'info');
      return;
    }

    try {
      setUpdatingId(applicationId);
      await api.updateApplicationStatus(applicationId, {
        status: newStatus,
        recruiterNotes: note,
        note
      });

      showToast(`Application status updated to '${newStatus}'!`, 'success');
      fetchApplicants();
    } catch (err) {
      showToast(err.message || 'Failed to update candidate status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div style={{ padding: '36px 0 64px 0', minHeight: '80vh' }}>
      <div className="container">
        {/* Back Link */}
        <Link
          to="/recruiter"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: 'var(--text-sm)',
            fontWeight: 600,
            color: 'var(--color-text-secondary)',
            marginBottom: '20px'
          }}
        >
          <ArrowLeft size={16} />
          <span>Back to Recruiter Studio</span>
        </Link>

        {/* Header Banner */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '32px'
          }}
        >
          <div>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Candidate Review Pipeline
            </span>
            <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, marginTop: '4px' }}>
              Applicants for: {job?.title || 'Job Opening'}
            </h1>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              {job?.company} • {applications.length} Candidate{applications.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        {/* Filter Bar & Candidate Search */}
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
          {/* Status Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {[
              { id: 'all', label: 'All Candidates' },
              { id: 'applied', label: 'Pending Review' },
              { id: 'reviewing', label: 'Screening' },
              { id: 'shortlisted', label: 'Shortlisted' },
              { id: 'interview', label: 'Interview Scheduled' },
              { id: 'accepted', label: 'Accepted' },
              { id: 'rejected', label: 'Rejected' }
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setStatusFilter(st.id)}
                className={`btn btn-sm ${statusFilter === st.id ? 'btn-primary' : 'btn-ghost'}`}
                style={{ fontSize: '11px', padding: '5px 12px' }}
              >
                {st.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '8px', minWidth: '240px' }}>
            <input
              type="text"
              placeholder="Search candidate or skill..."
              className="form-input"
              style={{ padding: '6px 12px', fontSize: 'var(--text-xs)' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="btn btn-outline btn-sm">
              <Search size={14} />
            </button>
          </form>
        </div>

        {/* Candidate List */}
        {loading ? (
          <LoadingSkeleton count={3} />
        ) : applications.length === 0 ? (
          <EmptyState
            icon={User}
            title="No applicants found"
            description="There are currently no candidates matching the selected status or search filter for this role."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {applications.map((app) => {
              const student = app.studentProfile;
              const currentStatus = selectedStatus[app._id] || app.status;

              return (
                <div key={app._id} className="card" style={{ padding: '24px' }}>
                  {/* Top Candidate Row */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '16px',
                      marginBottom: '16px'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 800 }}>
                          {student?.fullName || app.student?.email || 'Applicant'}
                        </h3>
                        <Badge variant={app.status} style={{ fontSize: '11px', textTransform: 'capitalize' }}>
                          ● {app.status}
                        </Badge>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: '6px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <GraduationCap size={14} />
                          {student?.university || 'University'} • {student?.degree || 'Student'}
                        </span>
                        {student?.cgpa && (
                          <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>
                            CGPA: {student.cgpa}/10.0
                          </span>
                        )}
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--color-text-muted)' }}>
                          <Calendar size={13} /> Applied on {new Date(app.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Resume Action */}
                    <div>
                      {app.resumeUrl ? (
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline btn-sm"
                          style={{ gap: '6px', fontWeight: 600 }}
                        >
                          <FileText size={15} color="var(--color-accent)" />
                          <span>View Resume ({app.resumeFilename || 'PDF'})</span>
                          <ExternalLink size={12} />
                        </a>
                      ) : (
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                          No resume document attached
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Skills tags */}
                  {student?.skills?.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                      {student.skills.map((s, idx) => (
                        <span key={idx} className="badge badge-default" style={{ fontSize: '11px' }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Cover Letter */}
                  {app.coverLetter && (
                    <div
                      style={{
                        padding: '12px 16px',
                        backgroundColor: 'var(--color-surface-subtle)',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: '16px',
                        fontSize: 'var(--text-xs)',
                        lineHeight: 1.6
                      }}
                    >
                      <span style={{ fontWeight: 700, color: 'var(--color-text-primary)', display: 'block', marginBottom: '4px' }}>
                        Candidate Cover Letter:
                      </span>
                      <p style={{ color: 'var(--color-text-secondary)', fontStyle: 'italic' }}>
                        "{app.coverLetter}"
                      </p>
                    </div>
                  )}

                  {/* Recruiter Action Strip: Status Transition & Feedback */}
                  <div
                    style={{
                      borderTop: '1px solid var(--color-border)',
                      paddingTop: '16px',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px'
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', flex: '1 1 380px' }}>
                      <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
                        Update Status:
                      </span>

                      <select
                        className="form-select"
                        style={{ width: 'auto', padding: '6px 12px', fontSize: 'var(--text-xs)' }}
                        value={selectedStatus[app._id] || app.status}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSelectedStatus((prev) => ({ ...prev, [app._id]: val }));
                        }}
                      >
                        <option value="applied">Applied (Pending)</option>
                        <option value="reviewing">Under Review / Screening</option>
                        <option value="shortlisted">Shortlisted for Round 2</option>
                        <option value="interview">Interview Scheduled</option>
                        <option value="accepted">Accepted / Offer Extended</option>
                        <option value="rejected">Rejected / Not Selected</option>
                      </select>

                      <input
                        type="text"
                        placeholder="Optional feedback / note for candidate..."
                        className="form-input"
                        style={{ flex: 1, minWidth: '180px', padding: '6px 12px', fontSize: 'var(--text-xs)' }}
                        value={feedbackNotes[app._id] || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFeedbackNotes((prev) => ({ ...prev, [app._id]: val }));
                        }}
                      />
                    </div>

                    <button
                      onClick={() => handleStatusUpdate(app._id)}
                      disabled={updatingId === app._id}
                      className="btn btn-primary btn-sm"
                      style={{ fontWeight: 700 }}
                    >
                      {updatingId === app._id ? 'Updating...' : 'Save Decision'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
