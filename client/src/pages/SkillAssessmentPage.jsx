import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ClipboardCheck, History } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useAuth } from '../hooks/useAuth';
import api, { extractErrorMessage } from '../services/api';
import { formatDate } from '../utils/formatters';

export default function SkillAssessmentPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [metadata, setMetadata] = useState(null);
  const [history, setHistory] = useState([]);
  const [selectedRole, setSelectedRole] = useState(user?.targetRole || 'Full Stack Developer');
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [questionCount, setQuestionCount] = useState(12);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [validationError, setValidationError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [metaRes, historyRes] = await Promise.all([
        api.get('/questions/topics'),
        api.get('/assessments/history'),
      ]);
      setMetadata(metaRes.data);
      setHistory(historyRes.data.assessments || []);

      const initialRole = user?.targetRole || metaRes.data.roles[0];
      setSelectedRole(initialRole);
      setSelectedTopics(metaRes.data.roleConfig[initialRole]?.topics || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load assessment configuration.'));
    } finally {
      setLoading(false);
    }
  }, [user?.targetRole]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectRole = (role) => {
    setSelectedRole(role);
    setValidationError('');
    if (metadata?.roleConfig?.[role]) {
      setSelectedTopics(metadata.roleConfig[role].topics);
    }
  };

  const toggleTopic = (topic) => {
    setValidationError('');
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleContinue = () => {
    if (selectedTopics.length === 0) {
      setValidationError('Please select at least one technical topic to continue.');
      return;
    }

    navigate('/assessments/instructions', {
      state: {
        role: selectedRole,
        topics: selectedTopics,
        questionCount,
      },
    });
  };

  return (
    <DashboardLayout title="Skill Assessment">
      <div className="page-header">
        <div>
          <h1>Role-Based Skill Assessment</h1>
          <p className="page-subtitle">
            Choose a career track and technical topics to evaluate your interview readiness.
          </p>
        </div>
      </div>

      {loading && <LoadingSpinner message="Loading career roles and topic bank..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={loadData} />}

      {!loading && !error && metadata && (
        <>
          <div className="card" style={{ marginBottom: 22 }}>
            <div className="card-header">
              <div>
                <h3 className="card-title">1. Select Target Career Role</h3>
                <p className="card-subtitle">
                  Each role pre-selects relevant core topics (customizable below)
                </p>
              </div>
            </div>

            <div className="role-card-grid">
              {metadata.roles.map((role) => {
                const info = metadata.roleConfig[role];
                const isSelected = selectedRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    className={`role-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectRole(role)}
                  >
                    <div className="flex-between" style={{ marginBottom: 6 }}>
                      <strong style={{ fontSize: '0.95rem' }}>{role}</strong>
                      {isSelected && <Check size={16} color="var(--primary)" />}
                    </div>
                    <p
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        margin: 0,
                      }}
                    >
                      {info?.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card" style={{ marginBottom: 22 }}>
            <div className="card-header">
              <div>
                <h3 className="card-title">2. Select Assessment Topics</h3>
                <p className="card-subtitle">
                  {selectedTopics.length} topic(s) selected · Questions are drawn dynamically from
                  MongoDB
                </p>
              </div>
              <div className="flex-row">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    setSelectedTopics(metadata.roleConfig[selectedRole]?.topics || [])
                  }
                >
                  Reset to Role Defaults
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setSelectedTopics([])}
                >
                  Clear All
                </button>
              </div>
            </div>

            <ErrorMessage message={validationError} />

            <div className="topic-chip-grid">
              {metadata.topics.map((topic) => {
                const isSelected = selectedTopics.includes(topic);
                const count = metadata.topicStats[topic]?.total || 0;
                return (
                  <button
                    key={topic}
                    type="button"
                    className={`topic-chip ${isSelected ? 'selected' : ''}`}
                    onClick={() => toggleTopic(topic)}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{topic}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {count} questions in bank
                      </div>
                    </div>
                    {isSelected && <Check size={16} color="var(--primary)" />}
                  </button>
                );
              })}
            </div>

            <div
              className="flex-between"
              style={{
                marginTop: 22,
                paddingTop: 18,
                borderTop: '1px solid var(--border-color)',
              }}
            >
              <div className="flex-row">
                <label className="form-label" htmlFor="question-count" style={{ margin: 0 }}>
                  Number of Questions:
                </label>
                <select
                  id="question-count"
                  className="form-control"
                  style={{ width: 150 }}
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                >
                  <option value={8}>8 Questions (8 min)</option>
                  <option value={12}>12 Questions (12 min)</option>
                  <option value={15}>15 Questions (15 min)</option>
                  <option value={20}>20 Questions (20 min)</option>
                </select>
              </div>

              <button type="button" className="btn btn-gradient" onClick={handleContinue}>
                <ClipboardCheck size={17} />
                <span>Review Instructions</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="flex-row">
                <History size={18} color="var(--primary)" />
                <h3 className="card-title">Past Assessment History</h3>
              </div>
            </div>

            {history.length === 0 ? (
              <div className="empty-state">
                <p style={{ margin: 0 }}>
                  No assessments completed yet. Configure your first assessment above!
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Role</th>
                      <th>Topics Covered</th>
                      <th>Correct</th>
                      <th>Score</th>
                      <th>Date</th>
                      <th>Report</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <strong>{item.role}</strong>
                        </td>
                        <td>{item.topics?.join(', ')}</td>
                        <td>
                          {item.correctAnswers} / {item.totalQuestions}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              item.scorePercentage >= 80
                                ? 'badge-strong'
                                : item.scorePercentage >= 60
                                ? 'badge-good'
                                : item.scorePercentage >= 40
                                ? 'badge-needs'
                                : 'badge-weak'
                            }`}
                          >
                            {item.scorePercentage}%
                          </span>
                        </td>
                        <td>{formatDate(item.createdAt)}</td>
                        <td>
                          <Link
                            to={`/assessments/results/${item._id}`}
                            className="btn btn-secondary btn-sm"
                          >
                            View Report
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
