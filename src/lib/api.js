const TOKEN_KEY = 'taskflow.token';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export const authStorage = {
  getToken: () => (typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY)),
  setToken: (token) => window.localStorage.setItem(TOKEN_KEY, token),
  clear: () => window.localStorage.removeItem(TOKEN_KEY),
};

function buildUrl(path) {
  if (!API_BASE || path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_BASE}${path}`;
}

async function request(path, options = {}) {
  const token = authStorage.getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(buildUrl(path), {
    ...options,
    headers,
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json().catch(() => ({})) : {};

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}

export const api = {
  login: (payload) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/api/auth/me'),
  listWorkspaces: () => request('/api/workspaces'),
  createWorkspace: (payload) => request('/api/workspaces', { method: 'POST', body: JSON.stringify(payload) }),
  updateWorkspace: (workspaceId, payload) => request(`/api/workspaces/${workspaceId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  inviteMember: (workspaceId, payload) => request(`/api/workspaces/${workspaceId}/invite`, { method: 'POST', body: JSON.stringify(payload) }),
  createProject: (workspaceId, payload) => request(`/api/projects/workspace/${workspaceId}`, { method: 'POST', body: JSON.stringify(payload) }),
  updateProject: (projectId, payload) => request(`/api/projects/${projectId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  addProjectMember: (projectId, payload) => request(`/api/projects/${projectId}/members`, { method: 'POST', body: JSON.stringify(payload) }),
  createTask: (projectId, payload) => request(`/api/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(payload) }),
  updateTask: (taskId, payload) => request(`/api/tasks/${taskId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteTasks: (taskIds) => request('/api/tasks', { method: 'DELETE', body: JSON.stringify({ taskIds }) }),
  addComment: (taskId, payload) => request(`/api/tasks/${taskId}/comments`, { method: 'POST', body: JSON.stringify(payload) }),
};
