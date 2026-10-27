import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { JobCard } from '../components/jobs/JobCard';
import { JobFilters } from '../components/jobs/JobFilters';
import { JobDetailModal } from '../components/jobs/JobDetailModal';
import { ApplyModal } from '../components/jobs/ApplyModal';
import { Pagination } from '../components/common/Pagination';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { Search, SlidersHorizontal } from 'lucide-react';

export const JobListings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, isStudent } = useAuth();
  const { showToast } = useToast();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyingJob, setApplyingJob] = useState(null);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    location: searchParams.get('location') || '',
    workplaceType: searchParams.get('workplaceType') || 'All',
    employmentType: searchParams.get('employmentType') || 'All',
    experienceLevel: searchParams.get('experienceLevel') || 'All',
    sortBy: searchParams.get('sortBy') || 'newest',
    page: parseInt(searchParams.get('page') || '1', 10)
  });

  const [meta, setMeta] = useState({
    totalJobs: 0,
    totalPages: 1,
    page: 1,
    limit: 10
  });

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const queryParams = {
        page: filters.page,
        limit: 9,
        sortBy: filters.sortBy
      };
      if (filters.search) queryParams.search = filters.search;
      if (filters.location) queryParams.location = filters.location;
      if (filters.workplaceType && filters.workplaceType !== 'All') queryParams.workplaceType = filters.workplaceType;
      if (filters.employmentType && filters.employmentType !== 'All') queryParams.employmentType = filters.employmentType;
      if (filters.experienceLevel && filters.experienceLevel !== 'All') queryParams.experienceLevel = filters.experienceLevel;

      const res = await api.getJobs(queryParams);
      if (res.success) {
        setJobs(res.data);
        if (res.meta) setMeta(res.meta);
      }
    } catch (err) {
      showToast(err.message || 'Error fetching jobs', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const handleResetFilters = () => {
    setFilters({
      search: '',
      location: '',
      workplaceType: 'All',
      employmentType: 'All',
      experienceLevel: 'All',
      sortBy: 'newest',
      page: 1
    });
  };

  const handleApplyClick = (job) => {
    if (!isAuthenticated) {
      showToast('Please sign in as a student to submit an application.', 'info');
      navigate('/login');
      return;
    }
    if (!isStudent) {
      showToast('Only student accounts can submit job applications.', 'info');
      return;
    }
    setSelectedJob(null);
    setApplyingJob(job);
  };

  return (
    <div style={{ padding: '40px 0 64px 0', minHeight: '80vh' }}>
      <div className="container">
        {/* Header Title & Sorting Bar */}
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
            <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800 }}>
              Explore Campus Opportunities
            </h1>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Showing {meta.totalJobs} verified position{meta.totalJobs === 1 ? '' : 's'} matching your criteria
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Mobile filter toggle */}
            <button
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              className="btn btn-outline btn-sm mobile-filter-btn"
              style={{ display: 'none' }}
            >
              <SlidersHorizontal size={14} />
              <span>Filters</span>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                Sort by:
              </span>
              <select
                className="form-select"
                style={{ width: 'auto', padding: '6px 12px', fontSize: 'var(--text-xs)' }}
                value={filters.sortBy}
                onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value, page: 1 }))}
              >
                <option value="newest">Recently Posted</option>
                <option value="salaryHigh">Highest Compensation</option>
                <option value="deadline">Application Deadline</option>
                <option value="popular">Most Applications</option>
              </select>
            </div>
          </div>
        </div>

        {/* Two-Column Grid: Filter Sidebar + Job Results */}
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '32px', alignItems: 'flex-start' }} className="jobs-layout-grid">
          {/* Filters Column */}
          <aside className="filters-sidebar">
            <JobFilters
              filters={filters}
              setFilters={setFilters}
              onReset={handleResetFilters}
            />
          </aside>

          {/* Results Column */}
          <main>
            {loading ? (
              <LoadingSkeleton count={4} />
            ) : jobs.length === 0 ? (
              <EmptyState
                icon={Search}
                title="No matching roles found"
                description="Try broadening your search keywords, clearing location filters, or resetting filters to view all openings."
                actionLabel="Reset All Filters"
                onAction={handleResetFilters}
              />
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                  {jobs.map((job) => (
                    <JobCard
                      key={job._id}
                      job={job}
                      onSelect={(j) => setSelectedJob(j)}
                    />
                  ))}
                </div>

                <Pagination
                  currentPage={meta.page}
                  totalPages={meta.totalPages}
                  onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))}
                />
              </>
            )}
          </main>
        </div>
      </div>

      {/* Responsive CSS */}
      <style>{`
        @media (max-width: 860px) {
          .jobs-layout-grid {
            grid-template-columns: 1fr !important;
          }
          .filters-sidebar {
            display: ${mobileFilterOpen ? 'block' : 'none'};
            margin-bottom: 24px;
          }
          .mobile-filter-btn {
            display: inline-flex !important;
          }
        }
      `}</style>

      {/* Modals */}
      {selectedJob && (
        <JobDetailModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onApply={(job) => handleApplyClick(job)}
        />
      )}

      {applyingJob && (
        <ApplyModal
          job={applyingJob}
          onClose={() => setApplyingJob(null)}
          onSuccess={() => {
            showToast('Application submitted successfully!', 'success');
          }}
        />
      )}
    </div>
  );
};
