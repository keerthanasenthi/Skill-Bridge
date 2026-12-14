import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckSquare } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import QuestionCard from '../components/QuestionCard';
import AssessmentTimer from '../components/AssessmentTimer';
import ConfirmationModal from '../components/ConfirmationModal';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import api, { extractErrorMessage } from '../services/api';

export default function AssessmentQuizPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const config = location.state;

  const [questions, setQuestions] = useState([]);
  const [timeLimitSeconds, setTimeLimitSeconds] = useState(600);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersMap, setAnswersMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const timeTakenRef = useRef(0);
  const submittedRef = useRef(false);

  const fetchQuestions = useCallback(async () => {
    if (!config?.topics?.length) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/questions/assessment', {
        params: {
          role: config.role,
          topics: config.topics.join(','),
          limit: config.questionCount || 12,
        },
      });
      setQuestions(data.questions || []);
      setTimeLimitSeconds(data.timeLimitSeconds || 600);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load assessment questions.'));
    } finally {
      setLoading(false);
    }
  }, [config]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const handleSubmitAssessment = useCallback(async () => {
    if (submittedRef.current || questions.length === 0) return;
    submittedRef.current = true;
    setSubmitting(true);
    setError('');

    try {
      const answersPayload = questions.map((q) => ({
        questionId: q._id,
        selectedOptionIndex:
          answersMap[q._id] !== undefined ? answersMap[q._id] : null,
      }));

      const { data } = await api.post('/assessments/submit', {
        role: config.role,
        topics: config.topics,
        timeLimitSeconds,
        timeTakenSeconds: timeTakenRef.current,
        answers: answersPayload,
      });

      navigate(`/assessments/results/${data.assessment._id}`, {
        state: { assessment: data.assessment },
        replace: true,
      });
    } catch (err) {
      submittedRef.current = false;
      setSubmitting(false);
      setShowConfirmModal(false);
      setError(extractErrorMessage(err, 'Failed to submit assessment. Please try again.'));
    }
  }, [answersMap, config, navigate, questions, timeLimitSeconds]);

  if (!config || !config.topics || config.topics.length === 0) {
    return <Navigate to="/assessments" replace />;
  }

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answersMap).length;
  const unansweredCount = questions.length - answeredCount;

  const handleSelectOption = (optionIndex) => {
    if (!currentQuestion) return;
    setAnswersMap((prev) => ({
      ...prev,
      [currentQuestion._id]: optionIndex,
    }));
  };

  return (
    <DashboardLayout title="Assessment Quiz">
      {loading && <LoadingSpinner message="Preparing your randomized assessment..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={fetchQuestions} />}

      {!loading && !error && questions.length > 0 && (
        <div style={{ maxWidth: 880, margin: '0 auto' }}>
          <div className="quiz-topbar">
            <div>
              <span className="badge badge-good">{config.role}</span>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                Answered {answeredCount} of {questions.length} questions
              </div>
            </div>

            <AssessmentTimer
              initialSeconds={timeLimitSeconds}
              paused={submitting}
              onTick={(elapsed) => {
                timeTakenRef.current = elapsed;
              }}
              onTimeUp={handleSubmitAssessment}
            />
          </div>

          <div className="card" style={{ marginBottom: 18, padding: 16 }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 10, color: 'var(--text-secondary)' }}>
              Question Navigator
            </div>
            <div className="question-palette">
              {questions.map((q, idx) => {
                const isAnswered = answersMap[q._id] !== undefined;
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q._id}
                    type="button"
                    className={`palette-dot ${isCurrent ? 'current' : isAnswered ? 'answered' : ''}`}
                    onClick={() => setCurrentIndex(idx)}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <QuestionCard
            question={currentQuestion}
            questionNumber={currentIndex + 1}
            totalQuestions={questions.length}
            selectedOptionIndex={answersMap[currentQuestion._id]}
            onSelectOption={handleSelectOption}
          />

          <div className="flex-between" style={{ marginTop: 20 }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft size={16} />
              <span>Previous</span>
            </button>

            <div className="flex-row">
              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                >
                  <span>Next</span>
                  <ArrowRight size={16} />
                </button>
              ) : null}

              <button
                type="button"
                className="btn btn-gradient"
                onClick={() => setShowConfirmModal(true)}
                disabled={submitting}
              >
                <CheckSquare size={16} />
                <span>Submit Assessment</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={showConfirmModal}
        title="Submit Technical Assessment?"
        message={
          unansweredCount > 0
            ? `You have ${unansweredCount} unanswered question(s). Unanswered questions will be marked incorrect. Are you sure you want to submit?`
            : 'You have answered all questions. Ready to calculate your score and skill breakdown?'
        }
        confirmText="Submit Now"
        confirmVariant="btn-gradient"
        loading={submitting}
        onCancel={() => setShowConfirmModal(false)}
        onConfirm={handleSubmitAssessment}
      />
    </DashboardLayout>
  );
}
