import { useCallback, useEffect, useState } from 'react';
import { Calendar, Save, UserCheck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../hooks/useAuth';
import api, { extractErrorMessage } from '../services/api';
import { formatDate, getInitials } from '../utils/formatters';

const CAREER_ROLES = [
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Python Developer',
  'Software Tester / QA Engineer',
];

export default function ProfilePage() {
  const { updateUserState } = useAuth();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ assessmentCount: 0, practiceCount: 0, completedTaskCount: 0 });
  const [formData, setFormData] = useState({
    name: '',
    targetRole: 'Full Stack Developer',
    college: '',
    graduationYear: '',
    bio: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/profile');
      setProfile(data.user);
      setStats(data.stats || { assessmentCount: 0, practiceCount: 0, completedTaskCount: 0 });
      setFormData({
        name: data.user.name || '',
        targetRole: data.user.targetRole || 'Full Stack Developer',
        college: data.user.college || '',
        graduationYear: data.user.graduationYear || '',
        bio: data.user.bio || '',
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load profile.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSaving(true);
    try {
      const { data } = await api.put('/profile', {
        name: formData.name.trim(),
        targetRole: formData.targetRole,
        college: formData.college.trim(),
        graduationYear: formData.graduationYear === '' ? null : Number(formData.graduationYear),
        bio: formData.bio.trim(),
      });
      setProfile(data.user);
      updateUserState(data.user);
      setSuccessMsg('Profile updated successfully.');
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Profile">
      <div className="page-header">
        <div>
          <h1>Profile &amp; Career Preferences</h1>
          <p className="page-subtitle">
            Manage your personal details and select your primary target career role.
          </p>
        </div>
      </div>

      {loading && <LoadingSpinner message="Loading profile..." />}
      {!loading && error && !profile && <ErrorMessage message={error} onRetry={fetchProfile} />}

      {!loading && profile && (
        <div className="grid-sidebar-split" style={{ gridTemplateColumns: '1fr 1.6fr' }}>
          <div className="card" style={{ alignSelf: 'start', textAlign: 'center' }}>
            <div
              className="user-avatar"
              style={{
                width: 76,
                height: 76,
                fontSize: '1.5rem',
                margin: '0 auto 14px',
              }}
            >
              {getInitials(profile.name)}
            </div>
            <h2 style={{ fontSize: '1.25rem', marginBottom: 4 }}>{profile.name}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 12 }}>
              {profile.email}
            </p>
            <span className="badge badge-good">{profile.targetRole}</span>

            <div
              style={{
                marginTop: 20,
                paddingTop: 18,
                borderTop: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                textAlign: 'left',
              }}
            >
              <div className="flex-between">
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <Calendar size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                  Member Since
                </span>
                <strong style={{ fontSize: '0.88rem' }}>{formatDate(profile.createdAt)}</strong>
              </div>
              <div className="flex-between">
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Assessments Taken
                </span>
                <strong>{stats.assessmentCount}</strong>
              </div>
              <div className="flex-between">
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Practice Quizzes
                </span>
                <strong>{stats.practiceCount}</strong>
              </div>
              <div className="flex-between">
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Roadmap Tasks Done
                </span>
                <strong>{stats.completedTaskCount}</strong>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="flex-row">
                <UserCheck size={18} color="var(--primary)" />
                <h3 className="card-title">Edit Profile Information</h3>
              </div>
            </div>

            {successMsg && <div className="alert alert-success">{successMsg}</div>}
            <ErrorMessage message={error} />

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="prof-name">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  className="form-control"
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-role">
                  Target Career Role
                </label>
                <select
                  id="prof-role"
                  className="form-control"
                  value={formData.targetRole}
                  onChange={(e) => setFormData((p) => ({ ...p, targetRole: e.target.value }))}
                >
                  {CAREER_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <p className="form-hint">
                  Updating your target role refreshes your Dashboard Job Readiness calculation.
                </p>
              </div>

              <div className="grid-2" style={{ gap: 14, marginBottom: 0 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-college">
                    College / University
                  </label>
                  <input
                    id="prof-college"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Anna University"
                    value={formData.college}
                    onChange={(e) => setFormData((p) => ({ ...p, college: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="prof-year">
                    Graduation Year
                  </label>
                  <input
                    id="prof-year"
                    type="number"
                    min="1990"
                    max="2035"
                    className="form-control"
                    placeholder="2026"
                    value={formData.graduationYear}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, graduationYear: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="prof-bio">
                  Short Bio / Preparation Goal
                </label>
                <textarea
                  id="prof-bio"
                  className="form-control"
                  placeholder="Share your interview preparation focus..."
                  value={formData.bio}
                  onChange={(e) => setFormData((p) => ({ ...p, bio: e.target.value }))}
                />
              </div>

              <button type="submit" className="btn btn-gradient" disabled={saving}>
                <Save size={16} />
                <span>{saving ? 'Saving Changes...' : 'Save Profile'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
