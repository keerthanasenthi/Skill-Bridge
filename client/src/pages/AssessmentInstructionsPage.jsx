import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Play, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';

export default function AssessmentInstructionsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const config = location.state;

  if (!config || !config.topics || config.topics.length === 0) {
    return <Navigate to="/assessments" replace />;
  }

  const { role, topics, questionCount = 12 } = config;
  const estimatedMinutes = questionCount;

  const handleStart = () => {
    navigate('/assessments/quiz', {
      state: { role, topics, questionCount },
    });
  };

  return (
    <DashboardLayout title="Assessment Instructions">
      <div style={{ maxWidth: 780, margin: '0 auto' }}>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ marginBottom: 14 }}
          onClick={() => navigate('/assessments')}
        >
          <ArrowLeft size={16} />
          <span>Back to Topic Selection</span>
        </button>

        <div className="card">
          <div className="flex-between" style={{ marginBottom: 18 }}>
            <div>
              <span className="badge badge-good" style={{ marginBottom: 8 }}>
                {role}
              </span>
              <h1 style={{ fontSize: '1.5rem', marginBottom: 4 }}>
                Assessment Instructions
              </h1>
              <p className="page-subtitle">
                Please read these guidelines carefully before starting the timer.
              </p>
            </div>
          </div>

          <div className="grid-3" style={{ marginBottom: 22 }}>
            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-subtle)',
              }}
            >
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Questions</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{questionCount} MCQs</div>
            </div>
            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-subtle)',
              }}
            >
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Time Limit</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {estimatedMinutes} Minutes
              </div>
            </div>
            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-subtle)',
              }}
            >
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Topics</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{topics.length} Selected</div>
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: '0.96rem', marginBottom: 8 }}>Selected Technical Topics</h3>
            <div className="flex-row">
              {topics.map((topic) => (
                <span key={topic} className="badge badge-neutral">
                  {topic}
                </span>
              ))}
            </div>
          </div>

          <div
            style={{
              padding: 18,
              borderRadius: 'var(--radius-sm)',
              background: 'var(--primary-soft)',
              border: '1px solid rgba(37, 99, 235, 0.2)',
              marginBottom: 24,
            }}
          >
            <h3 style={{ fontSize: '0.96rem', marginBottom: 10, color: 'var(--primary)' }}>
              Assessment Rules
            </h3>
            <ul
              style={{
                margin: 0,
                paddingLeft: 18,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                fontSize: '0.9rem',
                color: 'var(--text-primary)',
              }}
            >
              <li>
                <Clock size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                The countdown timer begins as soon as the questions load and auto-submits when time
                expires.
              </li>
              <li>
                <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Each question has 4 options with 1 correct answer. You can move freely between
                questions using Next, Previous, or the question number palette.
              </li>
              <li>
                <ShieldCheck size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Correct answers and explanations are calculated securely on the server and shown on
                the results page after submission.
              </li>
            </ul>
          </div>

          <div className="flex-between">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/assessments')}
            >
              Change Topics
            </button>
            <button type="button" className="btn btn-gradient" onClick={handleStart}>
              <Play size={16} />
              <span>Begin Assessment</span>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
