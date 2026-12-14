import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Map,
  TrendingUp,
  Zap,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import DashboardCard from '../components/DashboardCard';
import ProgressBar from '../components/ProgressBar';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { WeeklyActivityChart } from '../components/Charts';
import { useAuth } from '../hooks/useAuth';
import api, { extractErrorMessage } from '../services/api';
import { formatDate, getCategoryBadgeClass } from '../utils/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/dashboard');
      setData(res.data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard summary.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <DashboardLayout title="Dashboard">
      <div className="page-header">
        <div>
          <h1>Welcome back, {user?.name?.split(' ')[0] || 'Student'}</h1>
          <p className="page-subtitle">
            Target Role: <strong>{user?.targetRole || 'Full Stack Developer'}</strong> — track your
            interview readiness and weekly progress.
          </p>
        </div>
        <div className="flex-row">
          <Link to="/practice" className="btn btn-secondary">
            <Zap size={16} />
            <span>Quick Practice</span>
          </Link>
          <Link to="/assessments" className="btn btn-gradient">
            <ClipboardCheck size={16} />
            <span>Start Assessment</span>
          </Link>
        </div>
      </div>

      {loading && <LoadingSpinner message="Loading your preparation overview..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={fetchDashboard} />}

      {!loading && !error && data && (
        <>
          <div className="stats-grid">
            <DashboardCard
              title="Assessments Completed"
              value={data.summary.totalAssessments}
              helper="Saved technical evaluations"
              icon={ClipboardCheck}
              tone="blue"
            />
            <DashboardCard
              title="Average Assessment Score"
              value={`${data.summary.averageScore}%`}
              helper="Across all completed tests"
              icon={TrendingUp}
              tone={data.summary.averageScore >= 70 ? 'green' : 'orange'}
            />
            <DashboardCard
              title="Est. Job Readiness"
              value={`${data.summary.jobReadinessPercentage}%`}
              helper={`For ${data.summary.targetRole}`}
              icon={Award}
              tone="purple"
            />
            <DashboardCard
              title="Learning Tasks Completed"
              value={`${data.summary.tasksCompleted} / ${data.summary.totalTasks}`}
              helper="Roadmap milestones done"
              icon={CheckCircle2}
              tone="green"
            />
          </div>

          <div className="grid-sidebar-split">
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Weekly Learning Progress</h3>
                  <p className="card-subtitle">
                    Assessments, practice quizzes, and completed tasks over the last 7 days
                  </p>
                </div>
                <Link to="/analytics" className="btn btn-ghost btn-sm">
                  Full Analytics <ArrowRight size={14} />
                </Link>
              </div>
              <WeeklyActivityChart data={data.weeklyProgress} />
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Recommended Improvements</h3>
                  <p className="card-subtitle">Topics below 60% requiring focused review</p>
                </div>
                <Link to="/skill-gap" className="btn btn-ghost btn-sm">
                  Skill Gap <ArrowRight size={14} />
                </Link>
              </div>

              {data.recommendedImprovements.length === 0 ? (
                <div className="empty-state" style={{ padding: '28px 12px' }}>
                  <p style={{ margin: 0 }}>
                    {data.summary.totalAssessments === 0
                      ? 'Complete your first skill assessment to unlock personalized improvement insights.'
                      : 'Great work! All assessed topics are currently at 60% or above.'}
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {data.recommendedImprovements.map((item) => (
                    <div
                      key={item.topic}
                      style={{
                        padding: 12,
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-subtle)',
                        border: '1px solid var(--border-color)',
                      }}
                    >
                      <div className="flex-between" style={{ marginBottom: 6 }}>
                        <strong style={{ fontSize: '0.9rem' }}>{item.topic}</strong>
                        <span className={`badge ${getCategoryBadgeClass(item.category)}`}>
                          {item.latestScore}% · {item.category}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0 }}>
                        {item.recommendation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Skill Proficiency Overview</h3>
                  <p className="card-subtitle">Latest score per evaluated topic</p>
                </div>
                <Link to="/job-readiness" className="btn btn-ghost btn-sm">
                  Job Readiness <ArrowRight size={14} />
                </Link>
              </div>

              {data.skillOverview.length === 0 ? (
                <div className="empty-state">
                  <p>No skill scores recorded yet. Take an assessment to map your proficiency.</p>
                  <Link to="/assessments" className="btn btn-primary btn-sm">
                    Take Assessment
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {data.skillOverview.map((skill) => (
                    <ProgressBar
                      key={skill.topic}
                      value={skill.latestScore}
                      label={skill.topic}
                      rightLabel={`${skill.latestScore}% (${skill.category})`}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Upcoming Learning Tasks</h3>
                  <p className="card-subtitle">Priority actions from your roadmap</p>
                </div>
                <Link to="/roadmap" className="btn btn-ghost btn-sm">
                  Manage Roadmap <ArrowRight size={14} />
                </Link>
              </div>

              {data.upcomingTasks.length === 0 ? (
                <div className="empty-state">
                  <p>No pending tasks in your roadmap.</p>
                  <Link to="/roadmap" className="btn btn-secondary btn-sm">
                    <Map size={15} />
                    <span>Open Roadmap</span>
                  </Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {data.upcomingTasks.map((task) => (
                    <div
                      key={task._id}
                      className="flex-between"
                      style={{
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-color)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{task.title}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {task.topic} {task.dueDate ? `· Due ${formatDate(task.dueDate)}` : ''}
                        </div>
                      </div>
                      <div className="flex-row">
                        <span
                          className={`badge ${
                            task.priority === 'High'
                              ? 'badge-high'
                              : task.priority === 'Medium'
                              ? 'badge-medium'
                              : 'badge-low'
                          }`}
                        >
                          {task.priority}
                        </span>
                        <span
                          className={`badge ${
                            task.status === 'In Progress' ? 'badge-inprogress' : 'badge-pending'
                          }`}
                        >
                          {task.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Recent Assessment History</h3>
                <p className="card-subtitle">Review your latest timed evaluations and answers</p>
              </div>
              <Link to="/assessments" className="btn btn-secondary btn-sm">
                New Assessment
              </Link>
            </div>

            {data.recentAssessments.length === 0 ? (
              <div className="empty-state">
                <AlertTriangle size={28} color="#94a3b8" style={{ marginBottom: 8 }} />
                <p>You haven’t taken any technical assessments yet.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Career Role</th>
                      <th>Topics</th>
                      <th>Score</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentAssessments.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <strong>{item.role}</strong>
                        </td>
                        <td>{item.topicCount} topic(s)</td>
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
                            View Results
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
