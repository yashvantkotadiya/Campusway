import React, { useState } from 'react';
import { X, FileText, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

export const ApplyModal = ({ job, onClose, onSuccess }) => {
  const { profile, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);

  const hasExistingResume = Boolean(profile?.resumeUrl);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.type)) {
      showToast('Please upload a PDF, DOC, or DOCX document.', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('File size must be under 5MB.', 'error');
      return;
    }

    setSelectedFile(file);

    // Automatically upload to profile
    const formData = new FormData();
    formData.append('resume', file);

    try {
      setUploadingResume(true);
      await api.uploadResume(formData);
      await refreshUser();
      showToast('Resume uploaded and attached to your application.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to upload resume document', 'error');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!hasExistingResume && !selectedFile) {
      showToast('Please attach a resume before submitting your application.', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.applyToJob(job._id, {
        coverLetter,
        resumeUrl: profile?.resumeUrl,
        resumeFilename: profile?.resumeFilename || selectedFile?.name
      });

      showToast('Application submitted successfully!', 'success');
      if (onSuccess) onSuccess(res.data);
      onClose();
    } catch (err) {
      if (err.status === 409) {
        showToast('You have already applied for this position.', 'error');
      } else {
        showToast(err.message || 'Failed to submit application', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '600px' }}
      >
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

        <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 800, marginBottom: '4px' }}>
          Apply for {job.title}
        </h2>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: '24px' }}>
          {job.company} • {job.location}
        </p>

        <form onSubmit={handleSubmit}>
          {/* Resume Selection */}
          <div className="form-group">
            <label className="form-label">Resume / CV Document</label>
            {hasExistingResume ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  backgroundColor: 'var(--color-success-bg)',
                  border: '1px solid var(--color-success-border)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '8px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FileText size={20} color="var(--color-success)" />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>
                      {profile.resumeFilename || 'Your uploaded resume'}
                    </div>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-success)' }}>
                      Ready to submit from your student profile
                    </span>
                  </div>
                </div>

                <label
                  className="btn btn-outline btn-sm"
                  style={{ cursor: 'pointer', padding: '4px 8px', fontSize: 'var(--text-xs)' }}
                >
                  <Upload size={12} /> Replace
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            ) : (
              <div
                style={{
                  padding: '24px',
                  border: '2px dashed var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  textAlign: 'center',
                  backgroundColor: 'var(--color-surface-subtle)'
                }}
              >
                <Upload size={24} style={{ color: 'var(--color-text-muted)', marginBottom: '8px' }} />
                <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)', marginBottom: '4px' }}>
                  Upload your Resume (PDF or DOCX, max 5MB)
                </div>
                <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer', marginTop: '8px' }}>
                  Choose File
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            )}
            {uploadingResume && (
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-accent)' }}>
                Uploading resume to profile...
              </span>
            )}
          </div>

          {/* Cover Letter */}
          <div className="form-group">
            <label className="form-label">Cover Letter / Note to Recruiter (Optional)</label>
            <textarea
              className="form-textarea"
              rows={5}
              placeholder="Highlight why your skills and academic projects make you a strong fit for this early-career opportunity..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              maxLength={2000}
            />
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textAlign: 'right' }}>
              {coverLetter.length}/2000 characters
            </span>
          </div>

          {/* Form Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-accent"
              disabled={submitting || uploadingResume}
            >
              {submitting ? 'Submitting Application...' : 'Confirm & Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
