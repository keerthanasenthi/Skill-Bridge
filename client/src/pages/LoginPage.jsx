import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle2, LogIn } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { extractErrorMessage } from '../services/api';
import ErrorMessage from '../components/ErrorMessage';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to sign in. Please check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('demo@skillbridge.dev');
    setPassword('Demo@1234');
    setError('');
  };

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <div className="brand-logo">
          <div className="brand-icon">
            <BookOpen size={20} />
          </div>
          <div>
            <span className="brand-title" style={{ fontSize: '1.35rem' }}>
              SkillBridge
            </span>
            <span className="brand-subtitle">Smart Technical Interview Platform</span>
          </div>
        </div>

        <div>
          <h1 className="auth-hero-title">
            Turn technical skill gaps into interview readiness.
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '1.02rem', maxWidth: 460 }}>
            Benchmark your skills across target software engineering roles, uncover weak topics,
            and follow a data-driven learning roadmap.
          </p>

          <ul className="auth-hero-features">
            <li>
              <CheckCircle2 size={18} color="#60a5fa" />
              <span>Role-based timed assessments with instant topic breakdowns</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#60a5fa" />
              <span>Weighted Job Readiness Score &amp; Skill Gap Radar Charts</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#60a5fa" />
              <span>Personalized Learning Roadmap &amp; Difficulty-Filtered Practice</span>
            </li>
          </ul>
        </div>

        <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0 }}>
          Built for college students and fresh graduates preparing for technical interviews.
        </p>
      </section>

      <section className="auth-form-container">
        <div className="auth-card">
          <h2 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Welcome back</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 22 }}>
            Sign in to continue tracking your interview preparation.
          </p>

          <ErrorMessage message={error} />

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className="form-control"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-gradient"
              style={{ width: '100%', marginTop: 6 }}
              disabled={submitting}
            >
              <LogIn size={17} />
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          <div
            style={{
              marginTop: 18,
              padding: 12,
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div className="flex-between">
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Seeded demo account available
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={fillDemoCredentials}
              >
                Use Demo Account
              </button>
            </div>
          </div>

          <p
            style={{
              marginTop: 20,
              marginBottom: 0,
              textAlign: 'center',
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            New to SkillBridge?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
