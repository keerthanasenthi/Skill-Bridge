import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Award, CheckCircle2, Info, RotateCcw, Sliders, Target } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import ProgressBar from '../components/ProgressBar';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../hooks/useAuth';
import api, { extractErrorMessage } from '../services/api';
import { getCategoryBadgeClass } from '../utils/formatters';

const CAREER_ROLES = [
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Python Developer',
  'Software Tester / QA Engineer',
];

export default function JobReadinessPage() {
  const { user } = useAuth();
  const [selectedRole, setSelectedRole] = useState(user?.targetRole || 'Full Stack Developer');
  const [readiness, setReadiness] = useState(null);
  const [weightsDraft, setWeightsDraft] = useState({});
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [error, setError] = useState('');

  const fetchReadiness = useCallback(async (role, customWeights = null) => {
    setError('');
    if (!customWeights) setLoading(true);
    else setRecalculating(true);

    try {
      const params = { role };
      if (customWeights) {
        params.weights = JSON.stringify(customWeights);
      }
      const { data } = await api.get('/skills/readiness', { params });
      setReadiness(data);
      setWeightsDraft(data.appliedWeights || data.defaultWeights || {});
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to calculate job readiness score.'));
    } finally {
      setLoading(false);
      setRecalculating(false);
    }
  }, []);

  useEffect(() => {
    fetchReadiness(selectedRole);
  }, [selectedRole, fetchReadiness]);

  const handleWeightChange = (topic, val) => {
    const num = Math.min(100, Math.max(0, Number(val) || 0));
    setWeightsDraft((prev) => ({ ...prev, [topic]: num }));
  };

  const handleApplyWeights = () => {
    fetchReadiness(selectedRole, weightsDraft);
  };

  const handleResetWeights = () => {
    fetchReadiness(selectedRole, null);
  };

  const totalDraftWeight = Object.values(weightsDraft).reduce((sum, w) => sum + Number(w || 0), 0);

  return (
    <DashboardLayout title="Job Readiness">
      <div className="page-header">
        <div>
          <h1>Job Readiness Score</h1>
          <p className="page-subtitle">
            Weighted preparation estimate derived from your latest topic scores and target role
            requirements.
          </p>
        </div>

        <div className="flex-row">
          <label htmlFor="readiness-role" className="form-label" style={{ margin: 0 }}>
            Target Role:
          </label>
          <select
            id="readiness-role"
            className="form-control"
            style={{ width: 240 }}
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
          >
            {CAREER_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="alert alert-info">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Preparation Benchmark Disclaimer:</strong>{' '}
          {readiness?.disclaimer ||
            'This is an estimated preparation score calculated from your latest assessment results and role-specific skill weights—not a real employer hiring prediction.'}
        </div>
      </div>

      {loading && <LoadingSpinner message="Computing weighted job readiness..." />}
      {!loading && error && (
        <ErrorMessage message={error} onRetry={() => fetchReadiness(selectedRole)} />
      )}

      {!loading && !error && readiness && (
        <>
          <div className="grid-sidebar-split">
            <div className="card">
              <div className="flex-between" style={{ marginBottom: 18 }}>
                <div>
                  <span className="badge badge-good" style={{ marginBottom: 6 }}>
                    {readiness.role}
                  </span>
                  <h2 style={{ fontSize: '1.35rem', marginBottom: 4 }}>
                    Overall Readiness Score
                  </h2>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>
                    {readiness.roleDescription}
                  </p>
                </div>
                <div
                  style={{
                    minWidth: 112,
                    height: 112,
                    borderRadius: '50%',
                    background: 'var(--brand-gradient)',
                    color: '#ffffff',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 20px rgba(37, 99, 235, 0.28)',
                  }}
                >
                  <span style={{ fontSize: '1.85rem', fontWeight: 800, lineHeight: 1 }}>
                    {readiness.readinessPercentage}%
                  </span>
                  <span style={{ fontSize: '0.7rem', opacity: 0.9, marginTop: 4 }}>
                    Estimated
                  </span>
                </div>
              </div>

              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
                Assessed <strong>{readiness.assessedSkillCount}</strong> of{' '}
                <strong>{readiness.totalRoleSkills}</strong> core weighted skills for this role.
                Unassessed skills contribute 0% until evaluated.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {readiness.breakdown.map((item) => (
                  <div
                    key={item.topic}
                    style={{
                      padding: 12,
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                    }}
                  >
                    <div className="flex-between" style={{ marginBottom: 8 }}>
                      <div>
                        <strong>{item.topic}</strong>
                        <span
                          style={{
                            marginLeft: 8,
                            fontSize: '0.78rem',
                            color: 'var(--text-muted)',
                          }}
                        >
                          Weight: {item.weight}% · Contribution: +{item.contribution}%
                        </span>
                      </div>
                      <span className={`badge ${getCategoryBadgeClass(item.category)}`}>
                        {item.scorePercentage !== null
                          ? `${item.scorePercentage}% · ${item.category}`
                          : 'Not Assessed'}
                      </span>
                    </div>
                    <ProgressBar
                      value={item.scorePercentage || 0}
                      showHeader={false}
                      tone={
                        item.scorePercentage === null
                          ? 'orange'
                          : item.scorePercentage >= 80
                          ? 'green'
                          : item.scorePercentage >= 60
                          ? 'blue'
                          : item.scorePercentage >= 40
                          ? 'orange'
                          : 'red'
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <div className="flex-row">
                  <Sliders size={18} color="var(--primary)" />
                  <div>
                    <h3 className="card-title">Configurable Skill Weightages</h3>
                    <p className="card-subtitle">
                      Adjust role priorities (auto-normalized to 100%)
                    </p>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {Object.entries(weightsDraft).map(([topic, weightVal]) => (
                  <div key={topic}>
                    <div className="flex-between" style={{ marginBottom: 4 }}>
                      <label style={{ fontSize: '0.86rem', fontWeight: 600 }}>{topic}</label>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--primary)' }}>
                        {weightVal}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="60"
                      step="5"
                      value={weightVal}
                      onChange={(e) => handleWeightChange(topic, e.target.value)}
                      style={{ width: '100%' }}
                    />
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: 14,
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-subtle)',
                  fontSize: '0.82rem',
                  color: 'var(--text-secondary)',
                }}
              >
                Raw sum: <strong>{totalDraftWeight}%</strong> (automatically normalized to 100% on
                recalculation)
              </div>

              <div className="flex-between" style={{ marginTop: 16 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleResetWeights}
                  disabled={recalculating}
                >
                  <RotateCcw size={14} />
                  <span>Reset Defaults</span>
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleApplyWeights}
                  disabled={recalculating || totalDraftWeight <= 0}
                >
                  <Award size={14} />
                  <span>{recalculating ? 'Updating...' : 'Recalculate Score'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid-3" style={{ marginBottom: 24 }}>
            <div className="card">
              <div className="flex-row" style={{ marginBottom: 12 }}>
                <CheckCircle2 size={18} color="var(--success)" />
                <h3 className="card-title">Strong &amp; Good Skills</h3>
              </div>
              {readiness.strongSkills.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  No strong/good skills recorded for this role yet.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {readiness.strongSkills.map((s) => (
                    <div key={s.topic} className="flex-between">
                      <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{s.topic}</span>
                      <span className="badge badge-strong">{s.scorePercentage}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <div className="flex-row" style={{ marginBottom: 12 }}>
                <Target size={18} color="var(--warning)" />
                <h3 className="card-title">Requires Improvement</h3>
              </div>
              {readiness.improvingSkills.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  No skills currently in the 40–59% tier.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {readiness.improvingSkills.map((s) => (
                    <div key={s.topic} className="flex-between">
                      <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{s.topic}</span>
                      <span className="badge badge-needs">{s.scorePercentage}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <div className="flex-row" style={{ marginBottom: 12 }}>
                <AlertCircle size={18} color="var(--danger)" />
                <h3 className="card-title">Weak / Unassessed Skills</h3>
              </div>
              {readiness.weakSkills.length === 0 && readiness.unassessedSkills.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  All weighted role skills are at 40% or higher!
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {readiness.weakSkills.map((s) => (
                    <div key={s.topic} className="flex-between">
                      <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{s.topic}</span>
                      <span className="badge badge-weak">{s.scorePercentage}%</span>
                    </div>
                  ))}
                  {readiness.unassessedSkills.map((topic) => (
                    <div key={topic} className="flex-between">
                      <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{topic}</span>
                      <span className="badge badge-neutral">Not Assessed</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Recommendations to Boost Readiness</h3>
                <p className="card-subtitle">
                  High-impact actions ordered by role weightage and current gap
                </p>
              </div>
              <Link to="/assessments" className="btn btn-primary btn-sm">
                Take Assessment
              </Link>
            </div>

            {readiness.recommendations.length === 0 ? (
              <div className="empty-state" style={{ padding: 24 }}>
                You are performing strongly across every weighted skill for {readiness.role}!
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {readiness.recommendations.map((rec) => (
                  <div
                    key={rec.topic}
                    style={{
                      padding: 14,
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      background: 'var(--bg-subtle)',
                    }}
                  >
                    <div className="flex-between" style={{ marginBottom: 4 }}>
                      <strong>{rec.topic}</strong>
                      <span
                        className={`badge ${
                          rec.priority === 'High' ? 'badge-high' : 'badge-medium'
                        }`}
                      >
                        {rec.priority} Priority
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                      {rec.reason}
                    </div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                      {rec.action}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
