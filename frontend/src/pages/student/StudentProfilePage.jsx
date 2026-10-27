import React, { useState, useEffect } from 'react';
import {
  User,
  GraduationCap,
  FileText,
  Upload,
  Plus,
  Trash2,
  CheckCircle,
  ExternalLink,
  Code
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

export const StudentProfilePage = ({ onProfileUpdated }) => {
  const { profile, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    university: '',
    degree: '',
    major: '',
    graduationYear: 2026,
    cgpa: '',
    location: '',
    bio: '',
    skills: [],
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: ''
  });

  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || '',
        phone: profile.phone || '',
        university: profile.university || '',
        degree: profile.degree || '',
        major: profile.major || '',
        graduationYear: profile.graduationYear || 2026,
        cgpa: profile.cgpa !== undefined ? profile.cgpa : '',
        location: profile.location || '',
        bio: profile.bio || '',
        skills: profile.skills || [],
        linkedinUrl: profile.linkedinUrl || '',
        githubUrl: profile.githubUrl || '',
        portfolioUrl: profile.portfolioUrl || ''
      });
    }
  }, [profile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    if (formData.skills.includes(newSkill.trim())) {
      showToast('Skill already added', 'info');
      return;
    }
    setFormData((prev) => ({ ...prev, skills: [...prev.skills, newSkill.trim()] }));
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove)
    }));
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (!allowed.includes(file.type)) {
      showToast('Please upload a PDF, DOC, or DOCX document.', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast('Resume size must be under 5MB.', 'error');
      return;
    }

    const data = new FormData();
    data.append('resume', file);

    try {
      setUploadingResume(true);
      await api.uploadResume(data);
      await refreshUser();
      showToast('Resume uploaded and linked to profile successfully!', 'success');
      if (onProfileUpdated) onProfileUpdated();
    } catch (err) {
      showToast(err.message || 'Failed to upload resume document', 'error');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.cgpa && (formData.cgpa < 0 || formData.cgpa > 10)) {
      showToast('CGPA must be between 0.0 and 10.0.', 'error');
      return;
    }

    try {
      setSaving(true);
      await api.updateStudentProfile({
        ...formData,
        cgpa: formData.cgpa ? parseFloat(formData.cgpa) : undefined,
        graduationYear: formData.graduationYear ? parseInt(formData.graduationYear, 10) : undefined
      });
      await refreshUser();
      showToast('Student academic profile updated successfully!', 'success');
      if (onProfileUpdated) onProfileUpdated();
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Resume Card */}
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={18} color="var(--color-accent)" />
            <span>Resume / Curriculum Vitae</span>
          </h3>

          {profile?.resumeUrl ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px',
                backgroundColor: 'var(--color-success-bg)',
                border: '1px solid var(--color-success-border)',
                borderRadius: 'var(--radius-md)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <CheckCircle size={22} color="var(--color-success)" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', color: 'var(--color-text-primary)' }}>
                    {profile.resumeFilename || 'Active Resume File'}
                  </div>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-success)' }}>
                    Verified & ready for one-click job applications
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {profile.resumeUrl.startsWith('/') && (
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline btn-sm"
                    style={{ fontSize: 'var(--text-xs)', padding: '6px 12px' }}
                  >
                    View / Download
                  </a>
                )}
                <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer', fontSize: 'var(--text-xs)' }}>
                  <Upload size={14} /> Update File
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeUpload}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: '32px 24px',
                border: '2px dashed var(--color-border)',
                borderRadius: 'var(--radius-md)',
                textAlign: 'center',
                backgroundColor: 'var(--color-surface-subtle)'
              }}
            >
              <Upload size={28} color="var(--color-text-muted)" style={{ marginBottom: '8px' }} />
              <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>Upload Your Resume</h4>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: '4px', marginBottom: '16px' }}>
                PDF, DOC, or DOCX formats up to 5MB. Recruiters review this file when you apply.
              </p>
              <label className="btn btn-accent btn-sm" style={{ cursor: 'pointer' }}>
                {uploadingResume ? 'Uploading...' : 'Select File'}
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          )}
        </div>

        {/* Personal Information */}
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '16px' }}>
            Personal Details
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                name="fullName"
                className="form-input"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                name="phone"
                className="form-input"
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Current City / Location</label>
              <input
                type="text"
                name="location"
                className="form-input"
                placeholder="e.g. Bengaluru, India"
                value={formData.location}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '16px', marginBottom: 0 }}>
            <label className="form-label">Professional Summary / Bio</label>
            <textarea
              name="bio"
              className="form-textarea"
              rows={3}
              placeholder="Brief summary of your career objectives, technical focus, and aspirations..."
              value={formData.bio}
              onChange={handleChange}
              maxLength={1000}
            />
          </div>
        </div>

        {/* Academic Details */}
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <GraduationCap size={18} color="var(--color-primary)" />
            <span>Academic Background</span>
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">College / University Name</label>
              <input
                type="text"
                name="university"
                className="form-input"
                placeholder="e.g. National Institute of Tech"
                value={formData.university}
                onChange={handleChange}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Degree</label>
              <input
                type="text"
                name="degree"
                className="form-input"
                placeholder="e.g. B.Tech / MCA / B.Sc"
                value={formData.degree}
                onChange={handleChange}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Major / Field of Study</label>
              <input
                type="text"
                name="major"
                className="form-input"
                placeholder="e.g. Computer Science"
                value={formData.major}
                onChange={handleChange}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Graduation Year</label>
              <input
                type="number"
                name="graduationYear"
                className="form-input"
                min="2020"
                max="2035"
                value={formData.graduationYear}
                onChange={handleChange}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Cumulative GPA (out of 10.0)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                name="cgpa"
                className="form-input"
                placeholder="e.g. 8.95"
                value={formData.cgpa}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* Skills Tag Input */}
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Code size={18} color="var(--color-primary)" />
            <span>Technical Skills</span>
          </h3>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Add a skill (e.g. React.js, Express, MongoDB)..."
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSkill(e);
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddSkill}
              className="btn btn-outline"
              style={{ flexShrink: 0 }}
            >
              <Plus size={16} /> Add Skill
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {formData.skills.map((skill, idx) => (
              <span
                key={idx}
                className="badge badge-default"
                style={{
                  padding: '6px 12px',
                  fontSize: 'var(--text-xs)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}
                  aria-label={`Remove ${skill}`}
                >
                  ×
                </button>
              </span>
            ))}
            {formData.skills.length === 0 && (
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                No skills added yet. Add relevant programming languages, libraries, and frameworks.
              </span>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button
            type="submit"
            className="btn btn-accent btn-lg"
            disabled={saving}
            style={{ fontWeight: 700 }}
          >
            {saving ? 'Saving Changes...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
