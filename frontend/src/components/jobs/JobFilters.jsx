import React from 'react';
import { Search, MapPin, Filter, RotateCcw } from 'lucide-react';

export const JobFilters = ({ filters, setFilters, onReset }) => {
  const handleChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value, page: 1 }));
  };

  return (
    <div
      className="card"
      style={{
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Filter size={16} />
          <span>Filter Roles</span>
        </h3>
        <button
          onClick={onReset}
          className="btn btn-ghost btn-sm"
          style={{ fontSize: 'var(--text-xs)', gap: '4px', padding: '4px 8px' }}
        >
          <RotateCcw size={12} />
          <span>Reset</span>
        </button>
      </div>

      {/* Keyword Search */}
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label className="form-label">Keywords</label>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '32px' }}
            placeholder="Role, skill, or tech stack..."
            value={filters.search}
            onChange={(e) => handleChange('search', e.target.value)}
          />
        </div>
      </div>

      {/* Location */}
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label className="form-label">Location</label>
        <div style={{ position: 'relative' }}>
          <MapPin size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '32px' }}
            placeholder="City or state..."
            value={filters.location}
            onChange={(e) => handleChange('location', e.target.value)}
          />
        </div>
      </div>

      {/* Workplace Type */}
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label className="form-label">Workplace</label>
        <select
          className="form-select"
          value={filters.workplaceType}
          onChange={(e) => handleChange('workplaceType', e.target.value)}
        >
          <option value="All">All Workplaces</option>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
          <option value="On-site">On-site</option>
        </select>
      </div>

      {/* Employment Type */}
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label className="form-label">Employment Type</label>
        <select
          className="form-select"
          value={filters.employmentType}
          onChange={(e) => handleChange('employmentType', e.target.value)}
        >
          <option value="All">All Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Internship">Internship</option>
          <option value="Part-time">Part-time</option>
          <option value="Contract">Contract</option>
        </select>
      </div>

      {/* Experience Level */}
      <div className="form-group" style={{ marginBottom: 0 }}>
        <label className="form-label">Experience</label>
        <select
          className="form-select"
          value={filters.experienceLevel}
          onChange={(e) => handleChange('experienceLevel', e.target.value)}
        >
          <option value="All">All Levels</option>
          <option value="Student / Intern">Student / Intern</option>
          <option value="Entry-level (0-1 yrs)">Entry-level (0-1 yrs)</option>
          <option value="Associate (1-3 yrs)">Associate (1-3 yrs)</option>
        </select>
      </div>
    </div>
  );
};
