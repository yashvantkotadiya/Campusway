import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { GraduationCap, Lock, Mail, ArrowRight, Shield, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await login({ email, password });
      showToast('Signed in successfully!', 'success');

      // Smart redirection based on role
      const userRole = res.data.user.role;
      if (redirectPath && redirectPath !== '/') {
        navigate(redirectPath);
      } else if (userRole === 'admin') {
        navigate('/admin');
      } else if (userRole === 'recruiter') {
        navigate('/recruiter');
      } else {
        navigate('/student');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrorMsg('');
  };

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 16px' }}>
      <div style={{ width: '100%', maxWidth: '440px' }}>
        {/* Card Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: 'var(--color-primary)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-accent)',
              marginBottom: '16px'
            }}
          >
            <GraduationCap size={28} />
          </div>
          <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800 }}>
            Sign in to Campusway
          </h1>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: '6px' }}>
            Access student job applications, recruiter workflows, and placement administration.
          </p>
        </div>

        {/* Demo Fast-Login Helper for Viva / Evaluators */}
        <div
          style={{
            backgroundColor: 'var(--color-olive-subtle)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '16px',
            marginBottom: '24px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-olive)', marginBottom: '10px' }}>
            <Shield size={14} />
            <span>VIVA EVALUATOR QUICK DEMO ACCOUNTS:</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
            <button
              type="button"
              onClick={() => handleFillDemo('aarav.sharma@campusway.edu', 'StudentPassword123!')}
              className="btn btn-outline btn-sm"
              style={{ backgroundColor: '#fff', fontSize: '11px', padding: '6px 4px' }}
            >
              🎓 Student
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('recruiter.techcorp@example.com', 'RecruiterPassword123!')}
              className="btn btn-outline btn-sm"
              style={{ backgroundColor: '#fff', fontSize: '11px', padding: '6px 4px' }}
            >
              🏢 Recruiter
            </button>
            <button
              type="button"
              onClick={() => handleFillDemo('admin@campusway.edu', 'AdminPassword123!')}
              className="btn btn-outline btn-sm"
              style={{ backgroundColor: '#fff', fontSize: '11px', padding: '6px 4px' }}
            >
              🛡️ Admin
            </button>
          </div>
        </div>

        {/* Form Card */}
        <div className="card" style={{ padding: '32px' }}>
          {errorMsg && (
            <div
              style={{
                backgroundColor: 'var(--color-danger-bg)',
                border: '1px solid var(--color-danger-border)',
                borderRadius: 'var(--radius-md)',
                padding: '10px 14px',
                color: 'var(--color-danger)',
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
                marginBottom: '20px'
              }}
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                <input
                  type="email"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  placeholder="name@campusway.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                <input
                  type="password"
                  className="form-input"
                  style={{ paddingLeft: '38px' }}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-accent"
              style={{ width: '100%', marginTop: '16px', padding: '0.75rem', fontWeight: 700 }}
              disabled={submitting}
            >
              {submitting ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div
            style={{
              marginTop: '24px',
              paddingTop: '20px',
              borderTop: '1px solid var(--color-border)',
              textAlign: 'center',
              fontSize: 'var(--text-xs)',
              color: 'var(--color-text-secondary)'
            }}
          >
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--color-accent)', fontWeight: 700 }}>
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
