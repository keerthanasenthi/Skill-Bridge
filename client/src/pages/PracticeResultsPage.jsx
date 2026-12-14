import { Link, Navigate, useLocation } from 'react-router-dom';
import { Award, CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import DashboardCard from '../components/DashboardCard';
import { formatDuration } from '../utils/formatters';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function PracticeResultsPage() {
  const location = useLocation();
  const result = location.state?.result;

  if (!result) {
    return <Navigate to="/practice" replace />;
  }

  return (
    <DashboardLayout title="Practice Results">
      <div className="page-header">
        <div>
          <span className="badge badge-good" style={{ marginBottom: 6 }}>
            {result.topic} · {result.difficulty}
          </span>
          <h1>Practice Session Results</h1>
          <p className="page-subtitle">
            Session saved to your MongoDB practice history. Review explanations below.
          </p>
        </div>
        <div className="flex-row">
          <Link to="/practice" className="btn btn-gradient">
            <RotateCcw size={16} />
            <span>Practice Again</span>
          </Link>
        </div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <DashboardCard
          title="Practice Score"
          value={`${result.scorePercentage}%`}
          helper={`${result.correctAnswers} of ${result.questionCount} correct`}
          icon={Award}
          tone={result.scorePercentage >= 70 ? 'green' : 'orange'}
        />
        <DashboardCard
          title="Accuracy"
          value={`${result.correctAnswers} / ${result.questionCount}`}
          helper="Answered accurately"
          icon={CheckCircle2}
          tone="blue"
        />
        <DashboardCard
          title="Time Taken"
          value={formatDuration(result.timeTakenSeconds)}
          helper={`Limit: ${formatDuration(result.timeLimitSeconds)}`}
          icon={Clock}
          tone="purple"
        />
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Answer Explanations</h3>
        </div>

        {(result.review || []).map((item, idx) => (
          <div
            key={item.questionId || idx}
            className={`review-card ${item.isCorrect ? 'correct' : 'incorrect'}`}
          >
            <div className="flex-between" style={{ marginBottom: 8 }}>
              <div className="flex-row">
                <strong>Q{idx + 1}.</strong>
                <span className="badge badge-neutral">{item.difficulty}</span>
              </div>
              <span className={`badge ${item.isCorrect ? 'badge-strong' : 'badge-weak'}`}>
                {item.isCorrect ? (
                  <>
                    <CheckCircle2 size={13} /> Correct
                  </>
                ) : (
                  <>
                    <XCircle size={13} /> Incorrect
                  </>
                )}
              </span>
            </div>

            <p style={{ fontWeight: 600, marginBottom: 10 }}>{item.questionText}</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
              {(item.options || []).map((opt, optIdx) => {
                const isCorrectOpt = optIdx === item.correctOptionIndex;
                const isSelected = optIdx === item.selectedOptionIndex;
                let bg = 'var(--bg-subtle)';
                if (isCorrectOpt) bg = 'var(--success-soft)';
                else if (isSelected && !item.isCorrect) bg = 'var(--danger-soft)';

                return (
                  <div
                    key={optIdx}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 6,
                      background: bg,
                      fontSize: '0.88rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>
                      <strong>{OPTION_LETTERS[optIdx]}.</strong> {opt}
                    </span>
                    {isCorrectOpt && (
                      <strong style={{ color: 'var(--success-text)', fontSize: '0.78rem' }}>
                        Correct
                      </strong>
                    )}
                    {isSelected && !isCorrectOpt && (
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
              }}
            >
              <strong>Explanation:</strong> {item.explanation}
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
