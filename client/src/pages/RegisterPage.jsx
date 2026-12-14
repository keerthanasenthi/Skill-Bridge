import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle2, UserPlus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { extractErrorMessage } from '../services/api';
import ErrorMessage from '../components/ErrorMessage';

const CAREER_ROLES = [
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Python Developer',
  'Software Tester / QA Engineer',
];

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    targetRole: 'Full Stack Developer',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        targetRole: formData.targetRole,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Registration failed. Please review your details.'));
    } finally {
      setSubmitting(false);
    }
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
            Build measurable confidence before your next interview.
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: '1.02rem', maxWidth: 460 }}>
            Create your free student profile to take role-specific skill assessments and receive an
            actionable learning plan.
          </p>

          <ul className="auth-hero-features">
            <li>
              <CheckCircle2 size={18} color="#60a5fa" />
              <span>5 career role tracks with weighted readiness metrics</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#60a5fa" />
              <span>Detailed answer explanations after every assessment &amp; practice</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#60a5fa" />
              <span>Real-time progress analytics stored securely in MongoDB</span>
            </li>
          </ul>
        </div>

        <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0 }}>
          Your assessments, practice history, and roadmap tasks stay private to your account.
        </p>
      </section>

      <section className="auth-form-container">
        <div className="auth-card">
          <h2 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Create your account</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 20 }}>
            Get started with your personalized interview preparation workspace.
          </p>

          <ErrorMessage message={error} />

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">
                Full Name
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                className="form-control"
                placeholder="e.g. Priya Nair"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">
                Email Address
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                className="form-control"
                placeholder="priya@college.edu"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-role">
                Target Career Role
              </label>
              <select
                id="reg-role"
                name="targetRole"
                className="form-control"
                value={formData.targetRole}
                onChange={handleChange}
              >
                {CAREER_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid-2" style={{ gap: 12, marginBottom: 0 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="reg-password">
                  Password
                </label>
                <input
                  id="reg-password"
                  name="password"
                  type="password"
                  className="form-control"
                  placeholder="Min 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="reg-confirm">
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  name="confirmPassword"
                  type="password"
                  className="form-control"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-gradient"
              style={{ width: '100%', marginTop: 6 }}
              disabled={submitting}
            >
              <UserPlus size={17} />
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
            </button>
          </form>

          <p
            style={{
              marginTop: 20,
              marginBottom: 0,
              textAlign: 'center',
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
