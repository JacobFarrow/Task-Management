// src/pages/BoardPage.tsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tasks as tasksApi, projects as projectsApi, Task, TaskStage, Project } from '../services/api';

const STAGES: { key: TaskStage; label: string; emoji: string }[] = [
  { key: 'Todo', label: 'To Do', emoji: '📋' },
  { key: 'InProgress', label: 'In Progress', emoji: '⚡' },
  { key: 'Completed', label: 'Completed', emoji: '✅' },
];

const PRIORITY_COLORS: Record<string, string> = {
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#10b981',
};

export default function BoardPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const projectId = Number(id);

  const [project, setProject] = useState<Project | null>(null);
  const [taskList, setTaskList] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [dragTask, setDragTask] = useState<Task | null>(null);
  const [form, setForm] = useState({ title: '', description: '', priority: 'Medium', dueDate: '', stage: 'Todo' });
  const [error, setError] = useState('');

  useEffect(() => { loadAll(); }, [projectId]);

  const loadAll = async () => {
    try {
      const [proj, taskData] = await Promise.all([
        projectsApi.getById(projectId),
        tasksApi.getAll(projectId),
      ]);
      setProject(proj);
      setTaskList(taskData);
    } catch {
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  const getTasksByStage = (stage: TaskStage) =>
    taskList.filter(t => t.stage === stage).sort((a, b) => a.sortOrder - b.sortOrder);

  const openCreate = () => {
    setEditTask(null);
    setForm({ title: '', description: '', priority: 'Medium', dueDate: '', stage: 'Todo' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (task: Task) => {
    setEditTask(task);
    setForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
      stage: task.stage,
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editTask) {
        const updated = await tasksApi.update(projectId, editTask.id, {
          title: form.title,
          description: form.description,
          stage: form.stage,
          priority: form.priority,
          dueDate: form.dueDate || null,
        });
        setTaskList(prev => prev.map(t => t.id === editTask.id ? updated : t));
      } else {
        const created = await tasksApi.create(projectId, {
          title: form.title,
          description: form.description,
          priority: form.priority,
          dueDate: form.dueDate || null,
        });
        setTaskList(prev => [...prev, created]);
      }
      setShowModal(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save task');
    }
  };

  const handleDelete = async (taskId: number) => {
    if (!confirm('Delete this task?')) return;
    await tasksApi.delete(projectId, taskId);
    setTaskList(prev => prev.filter(t => t.id !== taskId));
  };

  // Drag and drop
  const handleDragStart = (task: Task) => setDragTask(task);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleDrop = async (e: React.DragEvent, stage: TaskStage) => {
    e.preventDefault();
    if (!dragTask || dragTask.stage === stage) { setDragTask(null); return; }
    const stageItems = getTasksByStage(stage);
    const newOrder = stageItems.length;
    const updated = await tasksApi.move(projectId, dragTask.id, stage, newOrder);
    setTaskList(prev => prev.map(t => t.id === dragTask.id ? updated : t));
    setDragTask(null);
  };

  if (loading) return <div className="loading-state">Loading board...</div>;

  return (
    <div className="app-layout">
      <header className="topbar">
        <div className="topbar-left">
          <button className="btn-ghost back-btn" onClick={() => navigate('/projects')}>← Back</button>
          <span className="project-dot-sm" style={{ background: project?.color }} />
          <span className="logo-text">{project?.name}</span>
        </div>
        <div className="topbar-right">
          <button className="btn-primary" onClick={openCreate}>+ Add Task</button>
        </div>
      </header>

      <main className="board-main">
        <div className="kanban-board">
          {STAGES.map(({ key, label, emoji }) => {
            const columnTasks = getTasksByStage(key);
            return (
              <div
                key={key}
                className={`kanban-column ${dragTask ? 'drop-target' : ''}`}
                onDragOver={handleDragOver}
                onDrop={e => handleDrop(e, key)}
              >
                <div className="column-header">
                  <span className="column-emoji">{emoji}</span>
                  <span className="column-label">{label}</span>
                  <span className="column-count">{columnTasks.length}</span>
                </div>

                <div className="column-tasks">
                  {columnTasks.map(task => (
                    <div
                      key={task.id}
                      className={`task-card ${dragTask?.id === task.id ? 'dragging' : ''}`}
                      draggable
                      onDragStart={() => handleDragStart(task)}
                      onDragEnd={() => setDragTask(null)}
                    >
                      <div className="task-priority-bar" style={{ background: PRIORITY_COLORS[task.priority] }} />
                      <div className="task-card-body">
                        <div className="task-header">
                          <span className="task-title">{task.title}</span>
                          <div className="task-actions">
                            <button className="icon-btn-sm" onClick={() => openEdit(task)}>✏️</button>
                            <button className="icon-btn-sm danger" onClick={() => handleDelete(task.id)}>✕</button>
                          </div>
                        </div>
                        {task.description && <p className="task-desc">{task.description}</p>}
                        <div className="task-meta">
                          <span className="priority-badge" style={{ color: PRIORITY_COLORS[task.priority] }}>
                            {task.priority}
                          </span>
                          {task.dueDate && (
                            <span className={`due-date ${new Date(task.dueDate) < new Date() && task.stage !== 'Completed' ? 'overdue' : ''}`}>
                              📅 {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {columnTasks.length === 0 && (
                    <div className="column-empty">Drop tasks here</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editTask ? 'Edit Task' : 'New Task'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="field">
                <label>Title</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="What needs to be done?"
                  required
                  maxLength={200}
                />
              </div>
              <div className="field">
                <label>Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Optional details..."
                  rows={3}
                />
              </div>
              <div className="field-row">
                <div className="field">
                  <label>Priority</label>
                  <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                {editTask && (
                  <div className="field">
                    <label>Stage</label>
                    <select value={form.stage} onChange={e => setForm(f => ({ ...f, stage: e.target.value }))}>
                      <option value="Todo">To Do</option>
                      <option value="InProgress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                )}
              </div>
              <div className="field">
                <label>Due Date</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
                />
              </div>
              {error && <div className="error-msg">{error}</div>}
              <div className="modal-actions">
                <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editTask ? 'Save Changes' : 'Add Task'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
