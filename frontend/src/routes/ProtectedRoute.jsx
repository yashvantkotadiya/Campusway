import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
          Verifying security session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return (
      <div className="container" style={{ padding: '64px 16px', textAlign: 'center', minHeight: '60vh' }}>
        <div
          style={{
            maxWidth: '500px',
            margin: '0 auto',
            padding: '32px',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-danger-border)',
            borderRadius: 'var(--radius-lg)'
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-danger-bg)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-danger)',
              marginBottom: '16px'
            }}
          >
            <ShieldAlert size={28} />
          </div>

          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 800, marginBottom: '8px' }}>
            Access Restricted (403 Forbidden)
          </h2>

          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginBottom: '20px' }}>
            This portal view is restricted to accounts with role{' '}
            <strong>[{allowedRoles.join(', ')}]</strong>. Your current role is <strong>'{user.role}'</strong>.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
            <Link to="/" className="btn btn-primary btn-sm">
              Return Home
            </Link>
            <Link to="/login" className="btn btn-outline btn-sm">
              Switch Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
};
