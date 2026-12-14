import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ClipboardCheck, Target, TrendingUp } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import DashboardCard from '../components/DashboardCard';
import SkillCard from '../components/SkillCard';
import { SkillRadarChart, TopicBarChart } from '../components/Charts';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import api, { extractErrorMessage } from '../services/api';

export default function SkillGapAnalysisPage() {
  const [data, setData] = useState(null);
  const [chartMode, setChartMode] = useState('radar');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalysis = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/skills/analysis');
      setData(res.data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load skill gap analysis.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalysis();
  }, [fetchAnalysis]);

  return (
    <DashboardLayout title="Skill Gap Analysis">
      <div className="page-header">
        <div>
          <h1>Skill Gap Analysis</h1>
          <p className="page-subtitle">
            Topic-wise categorization: Strong (80–100%), Good (60–79%), Needs Improvement
            (40–59%), Weak (&lt;40%).
          </p>
        </div>
        <Link to="/assessments" className="btn btn-gradient">
          <ClipboardCheck size={16} />
          <span>Take New Assessment</span>
        </Link>
      </div>

      {loading && <LoadingSpinner message="Analyzing your topic performance..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={fetchAnalysis} />}

      {!loading && !error && data && (
        <>
          <div className="stats-grid">
            <DashboardCard
              title="Strong Skills (80–100%)"
              value={data.summary.strongCount}
              helper="Interview-ready topics"
              icon={CheckCircle2}
              tone="green"
            />
            <DashboardCard
              title="Good Skills (60–79%)"
              value={data.summary.goodCount}
              helper="Solid foundation"
              icon={TrendingUp}
              tone="blue"
            />
            <DashboardCard
              title="Needs Improvement (40–59%)"
              value={data.summary.needsImprovementCount}
              helper="Practice recommended"
              icon={Target}
              tone="orange"
            />
            <DashboardCard
              title="Weak Areas (<40%)"
              value={data.summary.weakCount}
              helper="High priority gaps"
              icon={AlertTriangle}
              tone="red"
            />
          </div>

          {data.skills.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <h3>No Assessment Data Yet</h3>
                <p>
                  Complete at least one role-based skill assessment to visualize your topic
                  strengths and gaps.
                </p>
                <Link to="/assessments" className="btn btn-gradient">
                  Start Skill Assessment
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="card" style={{ marginBottom: 24 }}>
                <div className="card-header">
                  <div>
                    <h3 className="card-title">Topic Proficiency Visualization</h3>
                    <p className="card-subtitle">
                      Switch between Radar overview and Bar comparison across evaluated topics
                    </p>
                  </div>
                  <div className="flex-row">
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        chartMode === 'radar' ? 'btn-primary' : 'btn-secondary'
                      }`}
                      onClick={() => setChartMode('radar')}
                    >
                      Radar Chart
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${
                        chartMode === 'bar' ? 'btn-primary' : 'btn-secondary'
                      }`}
                      onClick={() => setChartMode('bar')}
                    >
                      Bar Chart
                    </button>
                  </div>
                </div>

                {chartMode === 'radar' ? (
                  <SkillRadarChart data={data.skills} />
                ) : (
                  <TopicBarChart data={data.skills} showAverage />
                )}
              </div>

              <div className="card-header" style={{ marginBottom: 14 }}>
                <div>
                  <h3 className="card-title">Detailed Topic Breakdown &amp; Recommendations</h3>
                  <p className="card-subtitle">
                    Ordered from lowest score to highest so priority gaps stand out first
                  </p>
                </div>
              </div>

              <div className="grid-3">
                {data.skills.map((skill) => (
                  <SkillCard key={skill.topic} skill={skill} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
