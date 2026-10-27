import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Github, ShieldCheck } from 'lucide-react';

export const Footer = () => {
  return (
    <footer
      style={{
        backgroundColor: 'var(--color-surface)',
        borderTop: '1px solid var(--color-border)',
        marginTop: 'auto',
        padding: '48px 0 24px 0'
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '32px',
            marginBottom: '40px'
          }}
        >
          {/* Col 1: Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-accent)'
                }}
              >
                <GraduationCap size={18} />
              </div>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
                Campus<span style={{ color: 'var(--color-accent)' }}>way</span>
              </span>
            </div>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
              A dedicated MERN-stack student placement and early-career recruitment portal connecting ambitious graduates with verified industry leaders.
            </p>
          </div>

          {/* Col 2: For Students */}
          <div>
            <h4 style={{ fontSize: 'var(--text-sm)', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-primary)', marginBottom: '16px' }}>
              For Students
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: 'var(--text-sm)' }}>
              <li><Link to="/jobs" style={{ color: 'var(--color-text-secondary)' }}>Explore Internships</Link></li>
              <li><Link to="/jobs?experienceLevel=Entry-level" style={{ color: 'var(--color-text-secondary)' }}>Entry-Level Positions</Link></li>
              <li><Link to="/student" style={{ color: 'var(--color-text-secondary)' }}>My Applications</Link></li>
              <li><Link to="/student/saved" style={{ color: 'var(--color-text-secondary)' }}>Saved Jobs</Link></li>
            </ul>
          </div>

          {/* Col 3: For Recruiters */}
          <div>
            <h4 style={{ fontSize: 'var(--text-sm)', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-primary)', marginBottom: '16px' }}>
              For Recruiters
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: 'var(--text-sm)' }}>
              <li><Link to="/recruiter/post-job" style={{ color: 'var(--color-text-secondary)' }}>Post Campus Job</Link></li>
              <li><Link to="/recruiter" style={{ color: 'var(--color-text-secondary)' }}>Candidate Pipeline</Link></li>
              <li><Link to="/login" style={{ color: 'var(--color-text-secondary)' }}>Recruiter Studio</Link></li>
            </ul>
          </div>

          {/* Col 4: Platform & Project */}
          <div>
            <h4 style={{ fontSize: 'var(--text-sm)', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--color-text-primary)', marginBottom: '16px' }}>
              Project Credentials
            </h4>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: '12px', lineHeight: 1.6 }}>
              Developed exclusively with MongoDB, Express.js, React.js, and Node.js for MCA Major Project demonstration and technical viva.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
              <ShieldCheck size={14} color="var(--color-accent)" />
              <span>OWASP Aligned & Secure JWT Auth</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            borderTop: '1px solid var(--color-border)',
            paddingTop: '20px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            fontSize: 'var(--text-xs)',
            color: 'var(--color-text-muted)'
          }}
        >
          <div>
            © {new Date().getFullYear()} Campusway Portal. Built with MERN Stack. All sample data is fictional.
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span>Environment: Production Ready</span>
            <span>REST API v1.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
