import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ArrowRight,
  Briefcase,
  Users,
  Building2,
  CheckCircle,
  GraduationCap,
  Sparkles,
  Layers,
  Shield,
  FileCheck
} from 'lucide-react';
import { JobCard } from '../components/jobs/JobCard';
import { JobDetailModal } from '../components/jobs/JobDetailModal';
import { ApplyModal } from '../components/jobs/ApplyModal';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export const Home = () => {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationTerm, setLocationTerm] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyingJob, setApplyingJob] = useState(null);

  const { isAuthenticated, isStudent, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.getJobs({ limit: 6, sortBy: 'newest' });
        if (res.success) {
          setFeaturedJobs(res.data);
        }
      } catch (err) {
        console.error('Error fetching jobs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    if (locationTerm) params.append('location', locationTerm);
    navigate(`/jobs?${params.toString()}`);
  };

  const handleQuickLogin = async (email, password) => {
    try {
      await login({ email, password });
      showToast(`Signed in successfully as ${email}`, 'success');
    } catch (err) {
      showToast(err.message || 'Demo login failed', 'error');
    }
  };

  const handleApplyClick = (job) => {
    if (!isAuthenticated) {
      showToast('Please sign in as a student to apply.', 'info');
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
    <div>
      {/* Hero Section with Editorial Typography */}
      <section
        style={{
          backgroundColor: 'var(--color-surface)',
          borderBottom: '1px solid var(--color-border)',
          padding: '72px 0 64px 0',
          position: 'relative'
        }}
      >
        <div className="container">
          <div style={{ maxWidth: '820px', margin: '0 auto', textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-accent-subtle)',
                color: 'var(--color-accent)',
                fontSize: 'var(--text-xs)',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: '20px'
              }}
            >
              <Sparkles size={14} />
              <span>Campus Recruitment Redefined</span>
            </div>

            <h1
              style={{
                fontSize: 'clamp(2.5rem, 5vw, 3.8rem)',
                fontWeight: 800,
                lineHeight: 1.15,
                color: 'var(--color-text-primary)',
                letterSpacing: '-0.03em',
                marginBottom: '24px'
              }}
            >
              Bridge the gap between <span className="font-serif" style={{ color: 'var(--color-accent)' }}>campus</span> and career.
            </h1>

            <p
              style={{
                fontSize: 'var(--text-lg)',
                color: 'var(--color-text-secondary)',
                lineHeight: 1.6,
                marginBottom: '40px',
                maxWidth: '680px',
                margin: '0 auto 40px auto'
              }}
            >
              Campusway connects graduating students with verified employers offering authentic internships, graduate training programs, and entry-level engineering roles.
            </p>

            {/* Public Live Search Box */}
            <form
              onSubmit={handleSearchSubmit}
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-xl)',
                padding: '8px',
                boxShadow: 'var(--shadow-md)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                alignItems: 'center'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', flex: '1 1 240px', padding: '8px 14px', gap: '10px' }}>
                <Search size={18} color="var(--color-text-muted)" />
                <input
                  type="text"
                  placeholder="Job title, skills (e.g. React, Node, Python)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', fontSize: 'var(--text-sm)' }}
                />
              </div>

              <div style={{ width: '1px', height: '32px', backgroundColor: 'var(--color-border)', display: 'none' }} className="search-divider" />

              <div style={{ display: 'flex', alignItems: 'center', flex: '1 1 180px', padding: '8px 14px', gap: '10px' }}>
                <MapPin size={18} color="var(--color-text-muted)" />
                <input
                  type="text"
                  placeholder="City, state, or Remote..."
                  value={locationTerm}
                  onChange={(e) => setLocationTerm(e.target.value)}
                  style={{ width: '100%', border: 'none', outline: 'none', background: 'transparent', fontSize: 'var(--text-sm)' }}
                />
              </div>

              <button type="submit" className="btn btn-accent" style={{ padding: '0.75rem 1.75rem', fontWeight: 700 }}>
                Find Openings
              </button>
            </form>

            {/* Quick Keyword Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px', marginTop: '20px', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
              <span>Popular searches:</span>
              {['Frontend React', 'Backend Node.js', 'MERN Stack', 'Internship', 'Remote', 'DevOps'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => navigate(`/jobs?search=${encodeURIComponent(tag)}`)}
                  style={{
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-full)',
                    padding: '2px 10px',
                    backgroundColor: 'var(--color-surface)',
                    color: 'var(--color-text-secondary)',
                    cursor: 'pointer',
                    fontSize: 'var(--text-xs)'
                  }}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Evaluator Quick Access Ribbon (Viva & Demo Helper) */}
      {!isAuthenticated && (
        <section style={{ backgroundColor: 'var(--color-olive-subtle)', borderBottom: '1px solid var(--color-border)', padding: '16px 0' }}>
          <div className="container" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} color="var(--color-olive)" />
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--color-olive)' }}>
                College Major Project Evaluator Pass:
              </span>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                Test role-based portals with one click:
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                onClick={() => handleQuickLogin('aarav.sharma@campusway.edu', 'StudentPassword123!')}
                className="btn btn-outline btn-sm"
                style={{ backgroundColor: '#fff', borderColor: 'var(--color-border)' }}
              >
                🎓 Student Demo (Aarav)
              </button>
              <button
                onClick={() => handleQuickLogin('recruiter.techcorp@example.com', 'RecruiterPassword123!')}
                className="btn btn-outline btn-sm"
                style={{ backgroundColor: '#fff', borderColor: 'var(--color-border)' }}
              >
                🏢 Recruiter Demo (TechCorp)
              </button>
              <button
                onClick={() => handleQuickLogin('admin@campusway.edu', 'AdminPassword123!')}
                className="btn btn-outline btn-sm"
                style={{ backgroundColor: '#fff', borderColor: 'var(--color-border)' }}
              >
                🛡️ Admin Demo (Placement)
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Featured Jobs Section */}
      <section style={{ padding: '64px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '32px' }}>
            <div>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Verified Opportunities
              </span>
              <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, marginTop: '4px' }}>
                Featured Early-Career Roles
              </h2>
            </div>
            <Link to="/jobs" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--color-accent)' }}>
              <span>View All Openings</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <LoadingSkeleton count={4} />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
              {featuredJobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  onSelect={(selected) => setSelectedJob(selected)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Domains / Specializations */}
      <section style={{ backgroundColor: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)', padding: '64px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 48px auto' }}>
            <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, marginBottom: '12px' }}>
              Explore Career Tracks
            </h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
              Curated positions tailored for computer science, MCA, IT, and software engineering graduates.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
            {[
              { title: 'Full-Stack & Web', icon: Layers, count: 'MERN, Next.js, APIs', query: 'Full-Stack' },
              { title: 'Backend & Cloud', icon: Building2, count: 'Node.js, Express, Docker', query: 'Backend' },
              { title: 'Frontend Engineering', icon: Sparkles, count: 'React, TypeScript, CSS', query: 'Frontend' },
              { title: 'Data & Analytics', icon: Briefcase, count: 'Python, SQL, MongoDB', query: 'Data' }
            ].map((domain, i) => {
              const Icon = domain.icon;
              return (
                <div
                  key={i}
                  className="card card-interactive"
                  onClick={() => navigate(`/jobs?search=${encodeURIComponent(domain.query)}`)}
                  style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}
                >
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--color-surface-subtle)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--color-accent)'
                    }}
                  >
                    <Icon size={22} />
                  </div>
                  <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>{domain.title}</h3>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>{domain.count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" style={{ padding: '72px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '650px', margin: '0 auto 48px auto' }}>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Structured Workflow
            </span>
            <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, marginTop: '6px', marginBottom: '12px' }}>
              How Campusway Works
            </h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
              Transparent, automated, and secure recruitment for students and hiring partners.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            <div className="card" style={{ padding: '32px 24px' }}>
              <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: 'var(--color-accent)', marginBottom: '12px' }}>
                01
              </div>
              <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, marginBottom: '8px' }}>
                Create Academic Profile
              </h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                Register as a student, showcase your GPA, academic projects, technical skill stack, and securely upload your verified PDF resume.
              </p>
            </div>

            <div className="card" style={{ padding: '32px 24px' }}>
              <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: 'var(--color-accent)', marginBottom: '12px' }}>
                02
              </div>
              <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, marginBottom: '8px' }}>
                Apply With One Click
              </h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                Discover verified internships and junior positions. Apply with your attached resume and optional tailored cover note with duplicate submission guards.
              </p>
            </div>

            <div className="card" style={{ padding: '32px 24px' }}>
              <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, color: 'var(--color-accent)', marginBottom: '12px' }}>
                03
              </div>
              <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700, marginBottom: '8px' }}>
                Track Recruitment Status
              </h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                Follow live status updates (Applied → In Review → Shortlisted → Interview). Recruiter notes and transparent interview notices sent right to your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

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
            showToast('Application submitted successfully! Track it in your Student Portal.', 'success');
          }}
        />
      )}
    </div>
  );
};
