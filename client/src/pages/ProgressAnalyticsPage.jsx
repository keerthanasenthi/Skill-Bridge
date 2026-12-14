import { useCallback, useEffect, useState } from 'react';
import { Award, BarChart3, CheckCircle2, TrendingUp, Zap } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import DashboardCard from '../components/DashboardCard';
import {
  ScoreTrendChart,
  TaskBreakdownPieChart,
  TopicBarChart,
  WeeklyActivityChart,
} from '../components/Charts';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import api, { extractErrorMessage } from '../services/api';

export default function ProgressAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/analytics');
      setData(res.data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load analytics data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const delta = data?.improvementMetrics?.deltaFromPrevious || 0;
  const deltaText = data?.improvementMetrics?.hasComparison
    ? `${delta >= 0 ? '+' : ''}${delta}%`
    : 'N/A';

  return (
    <DashboardLayout title="Progress Analytics">
      <div className="page-header">
        <div>
          <h1>Progress Analytics</h1>
          <p className="page-subtitle">
            Real-time trends computed directly from your assessments, practice quizzes, and roadmap
            tasks in MongoDB.
          </p>
        </div>
      </div>

      {loading && <LoadingSpinner message="Aggregating your learning analytics..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={fetchAnalytics} />}

      {!loading && !error && data && (
        <>
          <div className="stats-grid">
            <DashboardCard
              title="Latest Assessment Score"
              value={
                data.improvementMetrics.latestScore !== null
                  ? `${data.improvementMetrics.latestScore}%`
                  : '—'
              }
              helper="Most recent benchmark"
              icon={Award}
              tone="blue"
            />
            <DashboardCard
              title="Score Change (vs Previous)"
              value={deltaText}
              helper={
                data.improvementMetrics.hasComparison
                  ? `From ${data.improvementMetrics.previousScore}% to ${data.improvementMetrics.latestScore}%`
                  : 'Need 2+ assessments to compare'
              }
              icon={TrendingUp}
              tone={delta >= 0 ? 'green' : 'red'}
            />
            <DashboardCard
              title="Practice Sessions"
              value={data.practiceSummary.totalPracticeSessions}
              helper={`Avg practice score: ${data.practiceSummary.averagePracticeScore}%`}
              icon={Zap}
              tone="purple"
            />
            <DashboardCard
              title="Tasks Completed"
              value={data.taskCounts.Completed}
              helper={`${data.taskCounts.Pending + data.taskCounts['In Progress']} remaining`}
              icon={CheckCircle2}
              tone="green"
            />
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Assessment Performance Over Time</h3>
                  <p className="card-subtitle">Chronological progression across attempts</p>
                </div>
              </div>
              {data.assessmentTrend.length === 0 ? (
                <div className="empty-state">No assessment records yet.</div>
              ) : (
                <ScoreTrendChart data={data.assessmentTrend} />
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Learning Task Distribution</h3>
                  <p className="card-subtitle">Completed vs In Progress vs Pending tasks</p>
                </div>
              </div>
              <TaskBreakdownPieChart data={data.taskBreakdown} />
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Topic-Wise Proficiency (Latest vs Avg)</h3>
                  <p className="card-subtitle">Tracks how your latest score compares to your mean</p>
                </div>
              </div>
              {data.topicProficiency.length === 0 ? (
                <div className="empty-state">Complete an assessment to view topic comparisons.</div>
              ) : (
                <TopicBarChart data={data.topicProficiency} showAverage />
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">Weekly Learning Activity</h3>
                  <p className="card-subtitle">
                    Daily activity across assessments, practice quizzes, and task completions
                  </p>
                </div>
                <BarChart3 size={18} color="var(--primary)" />
              </div>
              <WeeklyActivityChart
                data={data.weeklyActivity.map((d) => ({
                  ...d,
                  practiceSessions: d.practice,
                }))}
              />
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
