import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckSquare, History, Play, Zap } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import QuestionCard from '../components/QuestionCard';
import AssessmentTimer from '../components/AssessmentTimer';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import api, { extractErrorMessage } from '../services/api';
import { formatDate, formatDuration } from '../utils/formatters';

export default function PracticeArenaPage() {
  const navigate = useNavigate();

  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState('JavaScript');
  const [difficulty, setDifficulty] = useState('Mixed');
  const [questionCount, setQuestionCount] = useState(5);
  const [history, setHistory] = useState([]);

  const [sessionQuestions, setSessionQuestions] = useState([]);
  const [timeLimitSeconds, setTimeLimitSeconds] = useState(225);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answersMap, setAnswersMap] = useState({});
  const [inProgress, setInProgress] = useState(false);

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const timeTakenRef = useRef(0);
  const submittedRef = useRef(false);

  const loadArena = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [metaRes, histRes] = await Promise.all([
        api.get('/questions/topics'),
        api.get('/practice/history'),
      ]);
      const availableTopics = metaRes.data.topics || [];
      setTopics(availableTopics);
      if (availableTopics.length > 0) {
        setSelectedTopic(availableTopics[0]);
      }
      setHistory(histRes.data.sessions || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load Practice Arena.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadArena();
  }, [loadArena]);

  const handleStartPractice = async (e) => {
    e.preventDefault();
    setError('');
    setStarting(true);
    submittedRef.current = false;
    timeTakenRef.current = 0;

    try {
      const { data } = await api.post('/practice/start', {
        topic: selectedTopic,
        difficulty,
        count: questionCount,
      });
      setSessionQuestions(data.questions || []);
      setTimeLimitSeconds(data.timeLimitSeconds || 180);
      setAnswersMap({});
      setCurrentIndex(0);
      setInProgress(true);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not start practice quiz.'));
    } finally {
      setStarting(false);
    }
  };

  const handleSubmitPractice = useCallback(async () => {
    if (submittedRef.current || sessionQuestions.length === 0) return;
    submittedRef.current = true;
    setSubmitting(true);
    setError('');

    try {
      const answers = sessionQuestions.map((q) => ({
        questionId: q._id,
        selectedOptionIndex:
          answersMap[q._id] !== undefined ? answersMap[q._id] : null,
      }));

      const { data } = await api.post('/practice/submit', {
        topic: selectedTopic,
        difficulty,
        timeLimitSeconds,
        timeTakenSeconds: timeTakenRef.current,
        answers,
      });

      navigate('/practice/results', {
        state: { result: data.result },
      });
    } catch (err) {
      submittedRef.current = false;
      setSubmitting(false);
      setError(extractErrorMessage(err, 'Failed to submit practice quiz.'));
    }
  }, [
    answersMap,
    difficulty,
    navigate,
    selectedTopic,
    sessionQuestions,
    timeLimitSeconds,
  ]);

  const currentQuestion = sessionQuestions[currentIndex];

  return (
    <DashboardLayout title="Practice Arena">
      <div className="page-header">
        <div>
          <h1>Practice Arena</h1>
          <p className="page-subtitle">
            Sharpen individual topics with timed, difficulty-filtered practice quizzes.
          </p>
        </div>
      </div>

      {loading && <LoadingSpinner message="Loading topics and practice history..." />}
      {!loading && error && <ErrorMessage message={error} />}

      {!loading && !inProgress && (
        <div className="grid-sidebar-split">
          <div className="card">
            <div className="card-header">
              <div className="flex-row">
                <Zap size={18} color="var(--secondary)" />
                <h3 className="card-title">Configure Practice Session</h3>
              </div>
            </div>

            <form onSubmit={handleStartPractice}>
              <div className="form-group">
                <label className="form-label" htmlFor="practice-topic">
                  Technical Topic
                </label>
                <select
                  id="practice-topic"
                  className="form-control"
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                >
                  {topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid-2" style={{ gap: 14, marginBottom: 0 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="practice-difficulty">
                    Difficulty Level
                  </label>
                  <select
                    id="practice-difficulty"
                    className="form-control"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    <option value="Mixed">Mixed (All Levels)</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="practice-count">
                    Number of Questions
                  </label>
                  <select
                    id="practice-count"
                    className="form-control"
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                  >
                    <option value={2}>2 Questions (Quick)</option>
                    <option value={4}>4 Questions</option>
                    <option value={6}>6 Questions</option>
                  </select>
                  <p className="form-hint">
                    Note: Each difficulty tier has 2 targeted questions per topic (6 total per
                    topic in Mixed mode).
                  </p>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-gradient"
                style={{ width: '100%', marginTop: 8 }}
                disabled={starting}
              >
                <Play size={16} />
                <span>{starting ? 'Starting Quiz...' : 'Start Timed Practice'}</span>
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="flex-row">
                <History size={18} color="var(--primary)" />
                <h3 className="card-title">Recent Practice History</h3>
              </div>
            </div>

            {history.length === 0 ? (
              <div className="empty-state">
                <p style={{ margin: 0 }}>
                  No practice sessions logged yet. Start a topic quiz to build momentum!
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Topic</th>
                      <th>Difficulty</th>
                      <th>Score</th>
                      <th>Time</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(0, 8).map((s) => (
                      <tr key={s._id}>
                        <td>
                          <strong>{s.topic}</strong>
                        </td>
                        <td>{s.difficulty}</td>
                        <td>
                          <span
                            className={`badge ${
                              s.scorePercentage >= 80
                                ? 'badge-strong'
                                : s.scorePercentage >= 60
                                ? 'badge-good'
                                : s.scorePercentage >= 40
                                ? 'badge-needs'
                                : 'badge-weak'
                            }`}
                          >
                            {s.scorePercentage}% ({s.correctAnswers}/{s.questionCount})
                          </span>
                        </td>
                        <td>{formatDuration(s.timeTakenSeconds)}</td>
                        <td>{formatDate(s.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {!loading && inProgress && currentQuestion && (
        <div style={{ maxWidth: 820, margin: '0 auto' }}>
          <div className="quiz-topbar">
            <div>
              <span className="badge badge-good">{selectedTopic}</span>{' '}
              <span className="badge badge-neutral">{difficulty}</span>
            </div>

            <AssessmentTimer
              initialSeconds={timeLimitSeconds}
              paused={submitting}
              onTick={(elapsed) => {
                timeTakenRef.current = elapsed;
              }}
              onTimeUp={handleSubmitPractice}
            />
          </div>

          <QuestionCard
            question={currentQuestion}
            questionNumber={currentIndex + 1}
            totalQuestions={sessionQuestions.length}
            selectedOptionIndex={answersMap[currentQuestion._id]}
            onSelectOption={(optIdx) =>
              setAnswersMap((prev) => ({ ...prev, [currentQuestion._id]: optIdx }))
            }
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
              {currentIndex < sessionQuestions.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(sessionQuestions.length - 1, i + 1))
                  }
                >
                  <span>Next Question</span>
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-gradient"
                  onClick={handleSubmitPractice}
                  disabled={submitting}
                >
                  <CheckSquare size={16} />
                  <span>{submitting ? 'Submitting...' : 'Finish & View Score'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
