import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Bookmark,
  CheckCircle,
  Clock,
  UserCheck,
  TrendingUp,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { MyApplicationsPage } from './MyApplicationsPage';
import { SavedJobsPage } from './SavedJobsPage';
import { StudentProfilePage } from './StudentProfilePage';

export const StudentDashboard = () => {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState('applications');
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [appsRes, savedRes] = await Promise.all([
        api.getMyApplications(),
        api.getSavedJobs()
      ]);
      if (appsRes.success) setApplications(appsRes.data);
      if (savedRes.success) setSavedJobs(savedRes.data);
    } catch (err) {
      console.error('Error fetching student dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalApplications = applications.length;
  const inReviewCount = applications.filter((a) => a.status === 'reviewing').length;
  const shortlistedCount = applications.filter((a) => ['shortlisted', 'interview', 'accepted'].includes(a.status)).length;

  return (
    <div style={{ padding: '36px 0 64px 0', minHeight: '80vh' }}>
      <div className="container">
        {/* Welcome Header */}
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
              Student Portal
            </span>
            <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginTop: '4px' }}>
              Welcome back, {profile?.fullName || user.email.split('@')[0]}
            </h1>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              {profile?.university || 'University Student'} • {profile?.degree || 'Candidate'}
            </p>
          </div>

          <Link to="/jobs" className="btn btn-accent btn-sm" style={{ fontWeight: 700 }}>
            Browse New Jobs →
          </Link>
        </div>

        {/* Stats Metrics Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase' }}>Applied</span>
              <FileText size={18} color="var(--color-primary)" />
            </div>
            <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800 }}>{totalApplications}</div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Total Submissions</span>
          </div>

          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase' }}>In Review</span>
              <Clock size={18} color="#B45309" />
            </div>
            <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: '#B45309' }}>{inReviewCount}</div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Under Screening</span>
          </div>

          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase' }}>Shortlisted</span>
              <TrendingUp size={18} color="var(--color-success)" />
            </div>
            <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--color-success)' }}>{shortlistedCount}</div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Progressed to Next Rounds</span>
          </div>

          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase' }}>Bookmarks</span>
              <Bookmark size={18} color="var(--color-accent)" />
            </div>
            <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--color-accent)' }}>{savedJobs.length}</div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Saved Roles</span>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            borderBottom: '1px solid var(--color-border)',
            marginBottom: '32px',
            overflowX: 'auto',
            paddingBottom: '4px'
          }}
        >
          {[
            { id: 'applications', label: `My Applications (${totalApplications})` },
            { id: 'saved', label: `Saved Jobs (${savedJobs.length})` },
            { id: 'profile', label: 'My Academic Profile & Resume' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '10px 16px',
                fontWeight: 700,
                fontSize: 'var(--text-sm)',
                borderBottom: activeTab === tab.id ? '2px solid var(--color-accent)' : '2px solid transparent',
                color: activeTab === tab.id ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                backgroundColor: 'transparent',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all var(--transition-fast)'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Tab Content */}
        {loading ? (
          <LoadingSkeleton count={3} />
        ) : (
          <div>
            {activeTab === 'applications' && (
              <MyApplicationsPage
                applications={applications}
                onRefresh={fetchData}
              />
            )}
            {activeTab === 'saved' && (
              <SavedJobsPage
                savedJobs={savedJobs}
                onRefresh={fetchData}
              />
            )}
            {activeTab === 'profile' && (
              <StudentProfilePage onProfileUpdated={fetchData} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
