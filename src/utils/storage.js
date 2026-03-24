const STORAGE_KEYS = {
  workspaceState: 'taskflow.workspaceState',
  currentWorkspaceId: 'taskflow.currentWorkspaceId',
};

export const safeParse = (value, fallback = null) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

export const loadWorkspaceState = () => {
  if (typeof window === 'undefined') return null;
  return safeParse(window.localStorage.getItem(STORAGE_KEYS.workspaceState), null);
};

export const saveWorkspaceState = (workspaceState) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.workspaceState, JSON.stringify(workspaceState));
};

export const loadCurrentWorkspaceId = () => {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(STORAGE_KEYS.currentWorkspaceId);
};

export const saveCurrentWorkspaceId = (workspaceId) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.currentWorkspaceId, workspaceId);
};

export const STORAGE_KEY_MAP = STORAGE_KEYS;
