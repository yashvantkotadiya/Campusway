import React, { useState, useEffect } from 'react';
import { Plus, X, Briefcase, DollarSign, MapPin } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';

export const PostJobPage = ({ jobToEdit, onSuccess, onCancel }) => {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    location: '',
    workplaceType: 'On-site',
    employmentType: 'Full-time',
    experienceLevel: 'Entry-level (0-1 yrs)',
    department: 'Software Engineering',
    salaryMin: 600000,
    salaryMax: 850000,
    salaryCurrency: 'INR',
    description: '',
    responsibilities: '',
    requirements: '',
    benefits: '',
    skillsRequired: [],
    vacancies: 1,
    deadline: ''
  });

  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    if (jobToEdit) {
      setFormData({
        title: jobToEdit.title || '',
        location: jobToEdit.location || '',
        workplaceType: jobToEdit.workplaceType || 'On-site',
        employmentType: jobToEdit.employmentType || 'Full-time',
        experienceLevel: jobToEdit.experienceLevel || 'Entry-level (0-1 yrs)',
        department: jobToEdit.department || 'Software Engineering',
        salaryMin: jobToEdit.salaryMin || '',
        salaryMax: jobToEdit.salaryMax || '',
        salaryCurrency: jobToEdit.salaryCurrency || 'INR',
        description: jobToEdit.description || '',
        responsibilities: jobToEdit.responsibilities ? jobToEdit.responsibilities.join('\n') : '',
        requirements: jobToEdit.requirements ? jobToEdit.requirements.join('\n') : '',
        benefits: jobToEdit.benefits ? jobToEdit.benefits.join('\n') : '',
        skillsRequired: jobToEdit.skillsRequired || [],
        vacancies: jobToEdit.vacancies || 1,
        deadline: jobToEdit.deadline ? new Date(jobToEdit.deadline).toISOString().split('T')[0] : ''
      });
    }
  }, [jobToEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!skillInput.trim()) return;
    if (formData.skillsRequired.includes(skillInput.trim())) return;
    setFormData((prev) => ({
      ...prev,
      skillsRequired: [...prev.skillsRequired, skillInput.trim()]
    }));
    setSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skillsRequired: prev.skillsRequired.filter((s) => s !== skillToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title || !formData.location || !formData.description) {
      showToast('Please fill in title, location, and description.', 'error');
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        ...formData,
        salaryMin: formData.salaryMin ? Number(formData.salaryMin) : 0,
        salaryMax: formData.salaryMax ? Number(formData.salaryMax) : 0,
        vacancies: formData.vacancies ? Number(formData.vacancies) : 1,
        responsibilities: formData.responsibilities
          ? formData.responsibilities.split('\n').map((s) => s.trim()).filter(Boolean)
          : [],
        requirements: formData.requirements
          ? formData.requirements.split('\n').map((s) => s.trim()).filter(Boolean)
          : [],
        benefits: formData.benefits
          ? formData.benefits.split('\n').map((s) => s.trim()).filter(Boolean)
          : [],
        deadline: formData.deadline ? new Date(formData.deadline) : null
      };

      if (jobToEdit) {
        await api.updateJob(jobToEdit._id, payload);
        showToast('Job listing updated successfully!', 'success');
      } else {
        await api.createJob(payload);
        showToast('New job listing published successfully!', 'success');
      }

      onSuccess();
    } catch (err) {
      showToast(err.message || 'Failed to save job opening', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card" style={{ padding: '32px', maxWidth: '850px', margin: '0 auto' }}>
      <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 800, marginBottom: '24px' }}>
        {jobToEdit ? `Edit Job Opening: ${jobToEdit.title}` : 'Post a New Campus Job Opening'}
      </h2>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Title */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Job Title *</label>
          <input
            type="text"
            name="title"
            className="form-input"
            placeholder="e.g. Junior Full-Stack Developer (MERN)"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        {/* 3-column row: Workplace, Type, Level */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Workplace Type</label>
            <select
              name="workplaceType"
              className="form-select"
              value={formData.workplaceType}
              onChange={handleChange}
            >
              <option value="On-site">On-site</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Employment Type</label>
            <select
              name="employmentType"
              className="form-select"
              value={formData.employmentType}
              onChange={handleChange}
            >
              <option value="Full-time">Full-time</option>
              <option value="Internship">Internship</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Experience Level</label>
            <select
              name="experienceLevel"
              className="form-select"
              value={formData.experienceLevel}
              onChange={handleChange}
            >
              <option value="Student / Intern">Student / Intern</option>
              <option value="Entry-level (0-1 yrs)">Entry-level (0-1 yrs)</option>
              <option value="Associate (1-3 yrs)">Associate (1-3 yrs)</option>
            </select>
          </div>
        </div>

        {/* Location & Department */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Location (City, State) *</label>
            <input
              type="text"
              name="location"
              className="form-input"
              placeholder="e.g. Bengaluru, Karnataka"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Department</label>
            <input
              type="text"
              name="department"
              className="form-input"
              placeholder="e.g. Software Engineering"
              value={formData.department}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Salary Min, Max & Vacancies */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Salary / Stipend Min</label>
            <input
              type="number"
              name="salaryMin"
              className="form-input"
              placeholder="e.g. 600000"
              value={formData.salaryMin}
              onChange={handleChange}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Salary / Stipend Max</label>
            <input
              type="number"
              name="salaryMax"
              className="form-input"
              placeholder="e.g. 850000"
              value={formData.salaryMax}
              onChange={handleChange}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Number of Vacancies</label>
            <input
              type="number"
              min="1"
              name="vacancies"
              className="form-input"
              value={formData.vacancies}
              onChange={handleChange}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Application Deadline</label>
            <input
              type="date"
              name="deadline"
              className="form-input"
              value={formData.deadline}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Description */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Job Description *</label>
          <textarea
            name="description"
            className="form-textarea"
            rows={5}
            placeholder="Comprehensive description of the team, role expectations, and projects..."
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        {/* Responsibilities (One per line) */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Key Responsibilities (One per line)</label>
          <textarea
            name="responsibilities"
            className="form-textarea"
            rows={3}
            placeholder="Implement responsive UI components in React&#10;Write unit and integration tests&#10;Collaborate with product designers"
            value={formData.responsibilities}
            onChange={handleChange}
          />
        </div>

        {/* Requirements (One per line) */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Requirements & Qualifications (One per line)</label>
          <textarea
            name="requirements"
            className="form-textarea"
            rows={3}
            placeholder="B.Tech / MCA in Computer Science or related degree&#10;Proficiency with JavaScript and React&#10;Strong communication and problem solving"
            value={formData.requirements}
            onChange={handleChange}
          />
        </div>

        {/* Benefits (One per line) */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Perks & Benefits (One per line)</label>
          <textarea
            name="benefits"
            className="form-textarea"
            rows={2}
            placeholder="Health Insurance&#10;Work from Home flexibility&#10;Pre-Placement Offer (PPO)"
            value={formData.benefits}
            onChange={handleChange}
          />
        </div>

        {/* Required Skills */}
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Required Skills & Technologies</label>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. React.js, Express, MongoDB..."
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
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
            >
              Add
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {formData.skillsRequired.map((s, idx) => (
              <span key={idx} className="badge badge-default" style={{ padding: '4px 10px' }}>
                {s}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(s)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: '6px' }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-ghost"
              disabled={submitting}
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            className="btn btn-accent btn-lg"
            disabled={submitting}
            style={{ fontWeight: 700 }}
          >
            {submitting ? 'Publishing...' : (jobToEdit ? 'Save Changes' : 'Publish Job Listing')}
          </button>
        </div>
      </form>
    </div>
  );
};
