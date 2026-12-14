import { useCallback, useEffect, useState } from 'react';
import { Calendar, Plus, Sparkles, Trash2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import ProgressBar from '../components/ProgressBar';
import ConfirmationModal from '../components/ConfirmationModal';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import api, { extractErrorMessage } from '../services/api';
import { formatDate } from '../utils/formatters';

const TOPICS = [
  'General',
  'JavaScript',
  'React.js',
  'Node.js',
  'Express.js',
  'MongoDB',
  'SQL and DBMS',
  'Data Structures and Algorithms',
  'OOP',
  'Operating Systems',
  'Computer Networks',
  'Software Testing',
  'Python',
];

export default function LearningRoadmapPage() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({ total: 0, completed: 0, pending: 0, inProgress: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    topic: 'JavaScript',
    priority: 'High',
    dueDate: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;

      const { data } = await api.get('/tasks', { params });
      setTasks(data.tasks || []);
      setSummary(data.summary || { total: 0, completed: 0, pending: 0, inProgress: 0 });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load learning roadmap.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, priorityFilter]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    try {
      await api.post('/tasks', formData);
      setFormData({
        title: '',
        description: '',
        topic: 'JavaScript',
        priority: 'Medium',
        dueDate: '',
      });
      setNotice('Learning task added to your roadmap.');
      await fetchTasks();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not create learning task.'));
    } finally {
      setSaving(false);
    }
  };

  const handleGenerateRecommendations = async () => {
    setError('');
    setNotice('');
    setGenerating(true);
    try {
      const { data } = await api.post('/tasks/generate');
      setNotice(data.message);
      await fetchTasks();
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not generate recommended tasks.'));
    } finally {
      setGenerating(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    setError('');
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      await fetchTasks();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update task status.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      await api.delete(`/tasks/${deleteTarget._id}`);
      setDeleteTarget(null);
      setNotice('Task removed.');
      await fetchTasks();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete task.'));
    } finally {
      setDeleting(false);
    }
  };

  const completionPct =
    summary.total > 0 ? Math.round((summary.completed / summary.total) * 100) : 0;

  return (
    <DashboardLayout title="Learning Roadmap">
      <div className="page-header">
        <div>
          <h1>Personalized Learning Roadmap</h1>
          <p className="page-subtitle">
            Generate targeted tasks from weak assessment topics or manage your own study milestones.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-gradient"
          onClick={handleGenerateRecommendations}
          disabled={generating}
        >
          <Sparkles size={16} />
          <span>{generating ? 'Analyzing Gaps...' : 'Auto-Generate From Skill Gaps'}</span>
        </button>
      </div>

      {notice && <div className="alert alert-success">{notice}</div>}
      <ErrorMessage message={error} />

      <div className="card" style={{ marginBottom: 22 }}>
        <div className="flex-between" style={{ marginBottom: 10 }}>
          <div>
            <strong>Roadmap Completion</strong>
            <span style={{ marginLeft: 10, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {summary.completed} completed · {summary.inProgress} in progress · {summary.pending}{' '}
              pending
            </span>
          </div>
          <strong>{completionPct}%</strong>
        </div>
        <ProgressBar value={completionPct} showHeader={false} tone="green" />
      </div>

      <div className="grid-sidebar-split" style={{ gridTemplateColumns: '1fr 1.6fr' }}>
        <div className="card" style={{ alignSelf: 'start' }}>
          <div className="card-header">
            <div className="flex-row">
              <Plus size={18} color="var(--primary)" />
              <h3 className="card-title">Add Learning Task</h3>
            </div>
          </div>

          <form onSubmit={handleCreateTask}>
            <div className="form-group">
              <label className="form-label" htmlFor="task-title">
                Task Title
              </label>
              <input
                id="task-title"
                type="text"
                className="form-control"
                placeholder="e.g. Solve 10 Sliding Window Problems"
                value={formData.title}
                onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-desc">
                Description
              </label>
              <textarea
                id="task-desc"
                className="form-control"
                placeholder="Add resources, chapters, or goals..."
                value={formData.description}
                onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              />
            </div>

            <div className="grid-2" style={{ gap: 12, marginBottom: 0 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="task-topic">
                  Topic
                </label>
                <select
                  id="task-topic"
                  className="form-control"
                  value={formData.topic}
                  onChange={(e) => setFormData((p) => ({ ...p, topic: e.target.value }))}
                >
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-priority">
                  Priority
                </label>
                <select
                  id="task-priority"
                  className="form-control"
                  value={formData.priority}
                  onChange={(e) => setFormData((p) => ({ ...p, priority: e.target.value }))}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-due">
                Due Date
              </label>
              <input
                id="task-due"
                type="date"
                className="form-control"
                value={formData.dueDate}
                onChange={(e) => setFormData((p) => ({ ...p, dueDate: e.target.value }))}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={saving}
            >
              <Plus size={16} />
              <span>{saving ? 'Adding Task...' : 'Create Task'}</span>
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Your Learning Tasks ({tasks.length})</h3>
            <div className="flex-row">
              <select
                className="form-control"
                style={{ width: 145 }}
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <select
                className="form-control"
                style={{ width: 145 }}
                aria-label="Filter by priority"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="">All Priorities</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner message="Loading roadmap tasks..." />
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <p>
                No learning tasks match the current filter. Add a task on the left or auto-generate
                tasks from your assessment gaps.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {tasks.map((task) => (
                <div
                  key={task._id}
                  style={{
                    padding: 16,
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    background:
                      task.status === 'Completed' ? 'rgba(22, 163, 74, 0.04)' : 'var(--bg-surface)',
                  }}
                >
                  <div className="flex-between" style={{ marginBottom: 6 }}>
                    <div className="flex-row">
                      <strong
                        style={{
                          textDecoration: task.status === 'Completed' ? 'line-through' : 'none',
                          color:
                            task.status === 'Completed'
                              ? 'var(--text-muted)'
                              : 'var(--text-primary)',
                        }}
                      >
                        {task.title}
                      </strong>
                      {task.source === 'recommended' && (
                        <span className="badge badge-good">Recommended</span>
                      )}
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
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--danger)' }}
                        aria-label={`Delete ${task.title}`}
                        onClick={() => setDeleteTarget(task)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {task.description && (
                    <p
                      style={{
                        fontSize: '0.86rem',
                        color: 'var(--text-secondary)',
                        marginBottom: 12,
                      }}
                    >
                      {task.description}
                    </p>
                  )}

                  <div className="flex-between">
                    <div className="flex-row" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      <span className="badge badge-neutral">{task.topic}</span>
                      {task.dueDate && (
                        <span className="flex-row" style={{ gap: 4 }}>
                          <Calendar size={13} />
                          Due {formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>

                    <select
                      className="form-control"
                      style={{ width: 150, padding: '6px 10px', fontSize: '0.84rem' }}
                      value={task.status}
                      aria-label={`Status for ${task.title}`}
                      onChange={(e) => handleStatusChange(task._id, e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Learning Task?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmText="Delete Task"
        confirmVariant="btn-danger"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </DashboardLayout>
  );
}
