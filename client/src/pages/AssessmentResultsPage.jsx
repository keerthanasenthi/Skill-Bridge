import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Clock,
  Map,
  Target,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import DashboardCard from '../components/DashboardCard';
import ProgressBar from '../components/ProgressBar';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import api, { extractErrorMessage } from '../services/api';
import {
  formatDate,
  formatDuration,
  getCategoryBadgeClass,
} from '../utils/formatters';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function AssessmentResultsPage() {
  const { id } = useParams();
  const location = useLocation();

  const [assessment, setAssessment] = useState(location.state?.assessment || null);
  const [loading, setLoading] = useState(!location.state?.assessment);
  const [error, setError] = useState('');
  const [roadmapNotice, setRoadmapNotice] = useState('');
  const [generatingTasks, setGeneratingTasks] = useState(false);

  const fetchResult = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/assessments/${id}`);
      setAssessment(data.assessment);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load assessment report.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!assessment || assessment._id !== id) {
      fetchResult();
    }
  }, [assessment, id, fetchResult]);

  const handleGenerateRoadmap = async () => {
    setGeneratingTasks(true);
    setRoadmapNotice('');
    try {
      const { data } = await api.post('/tasks/generate');
      setRoadmapNotice(data.message);
    } catch (err) {
      setRoadmapNotice(extractErrorMessage(err, 'Could not generate roadmap tasks.'));
    } finally {
      setGeneratingTasks(false);
    }
  };

  return (
    <DashboardLayout title="Assessment Results">
      {loading && <LoadingSpinner message="Loading your detailed assessment report..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={fetchResult} />}

      {!loading && !error && assessment && (
        <>
          <div className="page-header">
            <div>
              <span className="badge badge-good" style={{ marginBottom: 6 }}>
                {assessment.role}
              </span>
              <h1>Assessment Evaluation Report</h1>
              <p className="page-subtitle">
                Completed on {formatDate(assessment.createdAt)} · Topics:{' '}
                {assessment.topics?.join(', ')}
              </p>
            </div>
            <div className="flex-row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleGenerateRoadmap}
                disabled={generatingTasks}
              >
                <Map size={16} />
                <span>
                  {generatingTasks ? 'Generating...' : 'Generate Roadmap Tasks'}
                </span>
              </button>
              <Link to="/skill-gap" className="btn btn-gradient">
                <Target size={16} />
                <span>View Skill Gap Analysis</span>
              </Link>
            </div>
          </div>

          {roadmapNotice && <div className="alert alert-info">{roadmapNotice}</div>}

          <div className="stats-grid">
            <DashboardCard
              title="Overall Score"
              value={`${assessment.scorePercentage}%`}
              helper={
                assessment.scorePercentage >= 80
                  ? 'Strong mastery'
                  : assessment.scorePercentage >= 60
                  ? 'Good progress'
                  : 'Needs focused practice'
              }
              icon={Award}
              tone={
                assessment.scorePercentage >= 80
                  ? 'green'
                  : assessment.scorePercentage >= 60
                  ? 'blue'
                  : 'orange'
              }
            />
            <DashboardCard
              title="Correct Answers"
              value={`${assessment.correctAnswers} / ${assessment.totalQuestions}`}
              helper="Questions answered accurately"
              icon={CheckCircle2}
              tone="green"
            />
            <DashboardCard
              title="Incorrect / Skipped"
              value={assessment.totalQuestions - assessment.correctAnswers}
              helper="Topics to review below"
              icon={XCircle}
              tone="red"
            />
            <DashboardCard
              title="Time Taken"
              value={formatDuration(assessment.timeTakenSeconds)}
              helper={`Limit: ${formatDuration(assessment.timeLimitSeconds)}`}
              icon={Clock}
              tone="purple"
            />
          </div>

          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header">
              <div>
                <h3 className="card-title">Topic-Wise Performance Breakdown</h3>
                <p className="card-subtitle">
                  80–100% Strong · 60–79% Good · 40–59% Needs Improvement · Below 40% Weak
                </p>
              </div>
            </div>

            <div className="grid-2" style={{ marginBottom: 0 }}>
              {(assessment.topicBreakdown || []).map((tb) => (
                <div
                  key={tb.topic}
                  style={{
                    padding: 16,
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div className="flex-between" style={{ marginBottom: 10 }}>
                    <strong>{tb.topic}</strong>
                    <span className={`badge ${getCategoryBadgeClass(tb.category)}`}>
                      {tb.category}
                    </span>
                  </div>
                  <ProgressBar
                    value={tb.scorePercentage}
                    label={`${tb.correctAnswers} of ${tb.totalQuestions} correct`}
                    rightLabel={`${tb.scorePercentage}%`}
                  />
                  {tb.recommendation && (
                    <p
                      style={{
                        marginTop: 10,
                        marginBottom: 0,
                        fontSize: '0.84rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {tb.recommendation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Question-by-Question Review &amp; Explanations</h3>
                <p className="card-subtitle">
                  Inspect your selected answers and learn why each correct answer works
                </p>
              </div>
            </div>

            {(assessment.review || []).map((item, idx) => (
              <div
                key={item.questionId || idx}
                className={`review-card ${item.isCorrect ? 'correct' : 'incorrect'}`}
              >
                <div className="flex-between" style={{ marginBottom: 8 }}>
                  <div className="flex-row">
                    <strong>Q{idx + 1}.</strong>
                    <span className="badge badge-neutral">{item.topic}</span>
                    <span className="badge badge-neutral">{item.difficulty}</span>
                  </div>
                  <span
                    className={`badge ${item.isCorrect ? 'badge-strong' : 'badge-weak'}`}
                  >
                    {item.isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                </div>

                <p style={{ fontWeight: 600, marginBottom: 12 }}>{item.questionText}</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                  {(item.options || []).map((opt, optIdx) => {
                    const isCorrectOpt = optIdx === item.correctOptionIndex;
                    const isUserSelected = optIdx === item.selectedOptionIndex;
                    let bg = 'var(--bg-subtle)';
                    let border = 'transparent';
                    if (isCorrectOpt) {
                      bg = 'var(--success-soft)';
                      border = 'rgba(22, 163, 74, 0.35)';
                    } else if (isUserSelected && !item.isCorrect) {
                      bg = 'var(--danger-soft)';
                      border = 'rgba(220, 38, 38, 0.35)';
                    }

                    return (
                      <div
                        key={optIdx}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 6,
                          background: bg,
                          border: `1px solid ${border}`,
                          fontSize: '0.88rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 10,
                        }}
                      >
                        <span>
                          <strong>{OPTION_LETTERS[optIdx]}.</strong> {opt}
                        </span>
                        {isCorrectOpt && (
                          <strong style={{ color: 'var(--success-text)', fontSize: '0.78rem' }}>
                            Correct Answer
                          </strong>
                        )}
                        {isUserSelected && !isCorrectOpt && (
                          <strong style={{ color: 'var(--danger-text)', fontSize: '0.78rem' }}>
                            Your Choice
                          </strong>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: 6,
                    background: 'var(--primary-soft)',
                    fontSize: '0.86rem',
                    color: 'var(--text-primary)',
                  }}
                >
                  <strong>Explanation:</strong> {item.explanation}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
