export const projectRoute = (projectId, tab = 'tasks') => `/projects/${projectId}?tab=${tab}`;
export const taskRoute = (projectId, taskId) => `/projects/${projectId}/tasks/${taskId}`;
