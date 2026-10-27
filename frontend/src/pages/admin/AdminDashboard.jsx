import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  Briefcase,
  FileText,
  Download,
  Activity,
  UserCheck,
  ShieldCheck,
  History
} from 'lucide-react';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { ManageUsersPage } from './ManageUsersPage';
import { ManageJobsAdminPage } from './ManageJobsAdminPage';
import { AuditLogsPage } from './AuditLogsPage';

export const AdminDashboard = () => {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      showToast(err.message || 'Failed to fetch admin stats', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleExportCSV = () => {
    window.open(api.exportApplicationsCSVUrl(), '_blank');
    showToast('College placement CSV exported successfully.', 'success');
  };

  return (
    <div style={{ padding: '36px 0 64px 0', minHeight: '80vh' }}>
      <div className="container">
        {/* Admin Header */}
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
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--color-accent)', fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <ShieldAlert size={14} />
              <span>Campus Placement Administration</span>
            </div>
            <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginTop: '4px' }}>
              Platform Governance & Administration
            </h1>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Real-time monitoring, account moderation, placement records export, and security audit trails.
            </p>
          </div>

          <button
            onClick={handleExportCSV}
            className="btn btn-accent btn-md"
            style={{ fontWeight: 700, gap: '8px' }}
          >
            <Download size={16} />
            <span>Export Placement CSV</span>
          </button>
        </div>

        {/* Stats KPIs */}
        {loading ? (
          <LoadingSkeleton count={2} />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '32px' }}>
            <div className="card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase' }}>Registered Students</span>
                <Users size={18} color="var(--color-primary)" />
              </div>
              <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800 }}>{stats?.metrics?.totalStudents || 0}</div>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Verified Candidate Profiles</span>
            </div>

            <div className="card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase' }}>Recruiting Partners</span>
                <Briefcase size={18} color="var(--color-olive)" />
              </div>
              <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--color-olive)' }}>{stats?.metrics?.totalRecruiters || 0}</div>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Approved Corporate Partners</span>
            </div>

            <div className="card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase' }}>Active Jobs</span>
                <Activity size={18} color="var(--color-success)" />
              </div>
              <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--color-success)' }}>{stats?.metrics?.activeJobs || 0}</div>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Out of {stats?.metrics?.totalJobs || 0} total</span>
            </div>

            <div className="card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase' }}>Total Applications</span>
                <FileText size={18} color="var(--color-accent)" />
              </div>
              <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--color-accent)' }}>
                {stats?.metrics?.totalApplications || 0}
              </div>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Processed via Campusway</span>
            </div>
          </div>
        )}

        {/* Admin Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            borderBottom: '1px solid var(--color-border)',
            marginBottom: '32px'
          }}
        >
          {[
            { id: 'overview', label: 'Overview & Application Breakdown' },
            { id: 'users', label: 'User Management' },
            { id: 'jobs', label: 'Job Moderation' },
            { id: 'audit', label: 'Security Audit Logs' }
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
                cursor: 'pointer'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview Breakdown */}
        {activeTab === 'overview' && stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '16px' }}>
                Application Pipeline Distribution
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {Object.entries({
                  applied: { label: 'Pending Initial Screening', color: '#2A527A', count: stats.statusCounts?.applied || 0 },
                  reviewing: { label: 'Under Review', color: '#B45309', count: stats.statusCounts?.reviewing || 0 },
                  shortlisted: { label: 'Shortlisted Candidates', color: '#6B21A8', count: stats.statusCounts?.shortlisted || 0 },
                  interview: { label: 'Interview Scheduled', color: '#3730A3', count: stats.statusCounts?.interview || 0 },
                  accepted: { label: 'Accepted / Offers Made', color: '#065F46', count: stats.statusCounts?.accepted || 0 },
                  rejected: { label: 'Rejected', color: '#991B1B', count: stats.statusCounts?.rejected || 0 },
                  withdrawn: { label: 'Withdrawn by Student', color: '#475569', count: stats.statusCounts?.withdrawn || 0 }
                }).map(([key, item]) => (
                  <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', backgroundColor: 'var(--color-surface-subtle)', borderRadius: 'var(--radius-md)' }}>
                    <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                      {item.label}
                    </span>
                    <span style={{ fontWeight: 800, fontSize: 'var(--text-sm)', color: item.color }}>
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <History size={18} color="var(--color-primary)" />
                <span>Recent Platform Activity Trail</span>
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {stats.recentAuditLogs?.map((log, idx) => (
                  <div key={idx} style={{ padding: '10px 12px', borderLeft: '3px solid var(--color-accent)', backgroundColor: 'var(--color-surface-subtle)', borderRadius: '0 6px 6px 0', fontSize: 'var(--text-xs)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                      <span style={{ fontWeight: 700 }}>{log.action}</span>
                      <span style={{ color: 'var(--color-text-muted)' }}>{new Date(log.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <div style={{ color: 'var(--color-text-secondary)' }}>
                      {log.userEmail || 'System'} ({log.userRole || 'Automated'}) • IP: {log.ipAddress || '127.0.0.1'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: User Management */}
        {activeTab === 'users' && <ManageUsersPage />}

        {/* Tab 3: Job Moderation */}
        {activeTab === 'jobs' && <ManageJobsAdminPage />}

        {/* Tab 4: Audit Logs */}
        {activeTab === 'audit' && <AuditLogsPage />}
      </div>
    </div>
  );
};
