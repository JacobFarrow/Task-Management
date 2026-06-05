// src/services/api.ts
const BASE_URL = 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────
export interface AuthResponse {
  token: string;
  userId: string;
  email: string;
  displayName: string;
  expires: string;
}

export const auth = {
  register: (email: string, password: string, displayName: string) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, displayName }),
    }),
  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
};

// ── Projects ──────────────────────────────────────────────────
export interface Project {
  id: number;
  name: string;
  description: string;
  color: string;
  createdAt: string;
  taskCount: number;
}

export const projects = {
  getAll: () => request<Project[]>('/projects'),
  getById: (id: number) => request<Project>(`/projects/${id}`),
  create: (data: { name: string; description: string; color: string }) =>
    request<Project>('/projects', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: { name: string; description: string; color: string }) =>
    request<Project>(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: number) =>
    request<void>(`/projects/${id}`, { method: 'DELETE' }),
};

// ── Tasks ─────────────────────────────────────────────────────
export type TaskStage = 'Todo' | 'InProgress' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface Task {
  id: number;
  title: string;
  description: string;
  stage: TaskStage;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  sortOrder: number;
  projectId: number;
}

export const tasks = {
  getAll: (projectId: number) => request<Task[]>(`/projects/${projectId}/tasks`),
  create: (projectId: number, data: { title: string; description: string; priority: string; dueDate?: string | null }) =>
    request<Task>(`/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(data) }),
  update: (projectId: number, id: number, data: Partial<{ title: string; description: string; stage: string; priority: string; dueDate?: string | null }>) =>
    request<Task>(`/projects/${projectId}/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  move: (projectId: number, id: number, stage: string, sortOrder: number) =>
    request<Task>(`/projects/${projectId}/tasks/${id}/move`, { method: 'PATCH', body: JSON.stringify({ stage, sortOrder }) }),
  delete: (projectId: number, id: number) =>
    request<void>(`/projects/${projectId}/tasks/${id}`, { method: 'DELETE' }),
};
