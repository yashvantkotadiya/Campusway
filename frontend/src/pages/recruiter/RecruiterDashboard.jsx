import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Users,
  CheckCircle,
  PlusCircle,
  Clock,
  Building,
  TrendingUp,
  FileCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { ManageJobsPage } from './ManageJobsPage';
import { PostJobPage } from './PostJobPage';

export const RecruiterDashboard = () => {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState('jobs');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingJob, setEditingJob] = useState(null);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.getRecruiterJobs();
      if (res.success) {
        setJobs(res.data);
      }
    } catch (err) {
      console.error('Error fetching recruiter jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const totalApplicationsReceived = jobs.reduce((acc, job) => acc + (job.applicationsCount || 0), 0);
  const activeJobsCount = jobs.filter((j) => j.status === 'active').length;

  return (
    <div style={{ padding: '36px 0 64px 0', minHeight: '80vh' }}>
      <div className="container">
        {/* Recruiter Header */}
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
              Recruiter Studio
            </span>
            <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginTop: '4px' }}>
              {profile?.companyName || 'Hiring Dashboard'}
            </h1>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Recruiter: {profile?.fullName || user.email} • {profile?.companyIndustry || 'Technology'}
            </p>
          </div>

          <button
            onClick={() => {
              setEditingJob(null);
              setActiveTab('post');
            }}
            className="btn btn-accent btn-md"
            style={{ fontWeight: 700 }}
          >
            <PlusCircle size={18} />
            <span>Post a New Opening</span>
          </button>
        </div>

        {/* Recruiter Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase' }}>Active Jobs</span>
              <Briefcase size={18} color="var(--color-primary)" />
            </div>
            <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800 }}>{activeJobsCount}</div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Currently Accepting Candidates</span>
          </div>

          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase' }}>Total Jobs</span>
              <Building size={18} color="var(--color-olive)" />
            </div>
            <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--color-olive)' }}>{jobs.length}</div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>All Posted Positions</span>
          </div>

          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase' }}>Total Applicants</span>
              <Users size={18} color="var(--color-accent)" />
            </div>
            <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--color-accent)' }}>
              {totalApplicationsReceived}
            </div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Candidates Across Positions</span>
          </div>

          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase' }}>Verification</span>
              <CheckCircle size={18} color="var(--color-success)" />
            </div>
            <div style={{ fontSize: 'var(--text-xl)', fontWeight: 800, color: 'var(--color-success)', marginTop: '4px' }}>
              Verified Partner
            </div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Approved Campus Recruiter</span>
          </div>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            borderBottom: '1px solid var(--color-border)',
            marginBottom: '32px'
          }}
        >
          <button
            onClick={() => {
              setEditingJob(null);
              setActiveTab('jobs');
            }}
            style={{
              padding: '10px 16px',
              fontWeight: 700,
              fontSize: 'var(--text-sm)',
              borderBottom: activeTab === 'jobs' ? '2px solid var(--color-accent)' : '2px solid transparent',
              color: activeTab === 'jobs' ? 'var(--color-accent)' : 'var(--color-text-secondary)',
              backgroundColor: 'transparent',
              cursor: 'pointer'
            }}
          >
            Manage Job Listings ({jobs.length})
          </button>

          <button
            onClick={() => setActiveTab('post')}
            style={{
              padding: '10px 16px',
              fontWeight: 700,
              fontSize: 'var(--text-sm)',
              borderBottom: activeTab === 'post' ? '2px solid var(--color-accent)' : '2px solid transparent',
              color: activeTab === 'post' ? 'var(--color-accent)' : 'var(--color-text-secondary)',
              backgroundColor: 'transparent',
              cursor: 'pointer'
            }}
          >
            {editingJob ? 'Edit Job Opening' : 'Post a New Job'}
          </button>
        </div>

        {/* Tab Content */}
        {loading ? (
          <LoadingSkeleton count={3} />
        ) : (
          <div>
            {activeTab === 'jobs' && (
              <ManageJobsPage
                jobs={jobs}
                onRefresh={fetchJobs}
                onEditJob={(job) => {
                  setEditingJob(job);
                  setActiveTab('post');
                }}
              />
            )}

            {activeTab === 'post' && (
              <PostJobPage
                jobToEdit={editingJob}
                onSuccess={() => {
                  setEditingJob(null);
                  setActiveTab('jobs');
                  fetchJobs();
                }}
                onCancel={() => {
                  setEditingJob(null);
                  setActiveTab('jobs');
                }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
