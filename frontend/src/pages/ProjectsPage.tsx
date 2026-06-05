// src/pages/ProjectsPage.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { projects as projectsApi, Project } from '../services/api';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function ProjectsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [projectList, setProjectList] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [form, setForm] = useState({ name: '', description: '', color: COLORS[0] });
  const [error, setError] = useState('');

  useEffect(() => { loadProjects(); }, []);

  const loadProjects = async () => {
    try {
      const data = await projectsApi.getAll();
      setProjectList(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditProject(null);
    setForm({ name: '', description: '', color: COLORS[0] });
    setError('');
    setShowModal(true);
  };

  const openEdit = (p: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditProject(p);
    setForm({ name: p.name, description: p.description, color: p.color });
    setError('');
    setShowModal(true);
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Delete this project and all its tasks?')) return;
    await projectsApi.delete(id);
    setProjectList(prev => prev.filter(p => p.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editProject) {
        const updated = await projectsApi.update(editProject.id, form);
        setProjectList(prev => prev.map(p => p.id === editProject.id ? { ...updated, taskCount: p.taskCount } : p));
      } else {
        const created = await projectsApi.create(form);
        setProjectList(prev => [created, ...prev]);
      }
      setShowModal(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save project');
    }
  };

  return (
    <div className="app-layout">
      <header className="topbar">
        <div className="topbar-left">
          <span className="logo-icon">⬡</span>
          <span className="logo-text">TaskPortal</span>
        </div>
        <div className="topbar-right">
          <span className="user-name">{user?.displayName}</span>
          <button className="btn-ghost" onClick={logout}>Sign Out</button>
        </div>
      </header>

      <main className="main-content">
        <div className="page-header">
          <div>
            <h1>My Projects</h1>
            <p className="page-subtitle">{projectList.length} project{projectList.length !== 1 ? 's' : ''}</p>
          </div>
          <button className="btn-primary" onClick={openCreate}>+ New Project</button>
        </div>

        {loading ? (
          <div className="loading-state">Loading projects...</div>
        ) : projectList.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No projects yet</h3>
            <p>Create your first project to get started.</p>
            <button className="btn-primary" onClick={openCreate}>Create Project</button>
          </div>
        ) : (
          <div className="project-grid">
            {projectList.map(p => (
              <div key={p.id} className="project-card" onClick={() => navigate(`/projects/${p.id}`)}>
                <div className="project-card-accent" style={{ background: p.color }} />
                <div className="project-card-body">
                  <div className="project-card-header">
                    <div className="project-dot" style={{ background: p.color }} />
                    <div className="project-card-actions">
                      <button className="icon-btn" onClick={e => openEdit(p, e)} title="Edit">✏️</button>
                      <button className="icon-btn danger" onClick={e => handleDelete(p.id, e)} title="Delete">🗑️</button>
                    </div>
                  </div>
                  <h3 className="project-name">{p.name}</h3>
                  <p className="project-desc">{p.description || 'No description'}</p>
                  <div className="project-footer">
                    <span className="task-count">{p.taskCount} task{p.taskCount !== 1 ? 's' : ''}</span>
                    <span className="project-date">{new Date(p.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editProject ? 'Edit Project' : 'New Project'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="field">
                <label>Project Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Website Redesign"
                  required
                  maxLength={100}
                />
              </div>
              <div className="field">
                <label>Description</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Optional description..."
                  rows={3}
                  maxLength={500}
                />
              </div>
              <div className="field">
                <label>Color</label>
                <div className="color-picker">
                  {COLORS.map(c => (
                    <button
                      key={c}
                      type="button"
                      className={`color-swatch ${form.color === c ? 'selected' : ''}`}
                      style={{ background: c }}
                      onClick={() => setForm(f => ({ ...f, color: c }))}
                    />
                  ))}
                </div>
              </div>
              {error && <div className="error-msg">{error}</div>}
              <div className="modal-actions">
                <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">{editProject ? 'Save Changes' : 'Create Project'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
