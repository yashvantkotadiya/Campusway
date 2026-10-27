import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Briefcase,
  User,
  LogOut,
  Menu,
  X,
  Bookmark,
  PlusCircle,
  ShieldAlert,
  GraduationCap
} from 'lucide-react';

export const Navbar = () => {
  const { user, profile, isAuthenticated, isStudent, isRecruiter, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  return (
    <header
      style={{
        backgroundColor: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '70px' }}>
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '8px',
              backgroundColor: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-accent)'
            }}
          >
            <GraduationCap size={22} />
          </div>
          <div>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--color-text-primary)' }}>
              Campus<span style={{ color: 'var(--color-accent)' }}>way</span>
            </span>
            <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Student Job Portal
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav style={{ display: 'none', alignItems: 'center', gap: '24px' }} className="desktop-nav">
          <Link to="/jobs" style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
            Explore Jobs
          </Link>
          <a href="#how-it-works" style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
            How It Works
          </a>

          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginLeft: '12px' }}>
              {isStudent && (
                <>
                  <Link to="/student/saved" className="btn btn-ghost btn-sm" title="Saved Jobs">
                    <Bookmark size={16} />
                    <span>Saved</span>
                  </Link>
                  <Link to="/student" className="btn btn-outline btn-sm">
                    Student Portal
                  </Link>
                </>
              )}

              {isRecruiter && (
                <>
                  <Link to="/recruiter/post-job" className="btn btn-accent btn-sm">
                    <PlusCircle size={16} />
                    <span>Post a Job</span>
                  </Link>
                  <Link to="/recruiter" className="btn btn-outline btn-sm">
                    Recruiter Studio
                  </Link>
                </>
              )}

              {isAdmin && (
                <Link to="/admin" className="btn btn-outline btn-sm" style={{ borderColor: 'var(--color-accent)', color: 'var(--color-accent)' }}>
                  <ShieldAlert size={16} />
                  <span>Admin Panel</span>
                </Link>
              )}

              {/* User badge & Logout */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: '12px', borderLeft: '1px solid var(--color-border)' }}>
                <span className="badge badge-default" style={{ textTransform: 'capitalize' }}>
                  {user.role}
                </span>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {profile?.fullName || user.email.split('@')[0]}
                </span>
                <button
                  onClick={handleLogout}
                  className="btn btn-ghost btn-sm"
                  title="Sign Out"
                  style={{ padding: '6px' }}
                >
                  <LogOut size={16} />
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: '12px' }}>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile menu toggle */}
        <button
          className="mobile-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Navigation Menu"
          style={{ padding: '8px', color: 'var(--color-text-primary)' }}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderBottom: '1px solid var(--color-border)',
            padding: '16px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}
        >
          <Link to="/jobs" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, padding: '8px 0' }}>
            Explore Jobs
          </Link>
          <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} style={{ fontWeight: 600, padding: '8px 0' }}>
            How It Works
          </a>

          <div style={{ height: '1px', backgroundColor: 'var(--color-border)', margin: '4px 0' }} />

          {isAuthenticated ? (
            <>
              {isStudent && (
                <>
                  <Link to="/student" onClick={() => setMobileMenuOpen(false)} className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                    Student Portal
                  </Link>
                  <Link to="/student/saved" onClick={() => setMobileMenuOpen(false)} className="btn btn-ghost" style={{ justifyContent: 'flex-start' }}>
                    Saved Jobs
                  </Link>
                </>
              )}
              {isRecruiter && (
                <>
                  <Link to="/recruiter" onClick={() => setMobileMenuOpen(false)} className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                    Recruiter Studio
                  </Link>
                  <Link to="/recruiter/post-job" onClick={() => setMobileMenuOpen(false)} className="btn btn-accent" style={{ justifyContent: 'flex-start' }}>
                    Post a Job
                  </Link>
                </>
              )}
              {isAdmin && (
                <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>
                  Admin Panel
                </Link>
              )}
              <button onClick={handleLogout} className="btn btn-danger" style={{ justifyContent: 'flex-start', marginTop: '8px' }}>
                <LogOut size={16} /> Sign Out ({user.email})
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '8px' }}>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn btn-outline" style={{ width: '100%' }}>
                Sign In
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="btn btn-primary" style={{ width: '100%' }}>
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Style for responsive visibility */}
      <style>{`
        @media (min-width: 860px) {
          .desktop-nav { display: flex !important; }
          .mobile-toggle { display: none !important; }
        }
      `}</style>
    </header>
  );
};
