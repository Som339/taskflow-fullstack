import { createSlice } from '@reduxjs/toolkit';
import { loadCurrentWorkspaceId, saveCurrentWorkspaceId } from '../utils/storage';

const persistedWorkspaceId = loadCurrentWorkspaceId();

const getWorkspaceById = (workspaces, workspaceId) =>
  workspaces.find((workspace) => workspace.id === workspaceId) || workspaces[0] || null;

const initialState = {
  workspaces: [],
  currentWorkspace: null,
  loading: true,
  error: null,
  initialized: false,
};

const syncWorkspace = (state) => {
  if (!state.currentWorkspace) return;
  state.workspaces = state.workspaces.map((workspace) =>
    workspace.id === state.currentWorkspace.id ? state.currentWorkspace : workspace,
  );
};

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setWorkspaceError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    setWorkspaces: (state, action) => {
      state.workspaces = action.payload;
      state.currentWorkspace = getWorkspaceById(action.payload, persistedWorkspaceId || state.currentWorkspace?.id);
      state.loading = false;
      state.initialized = true;
      state.error = null;
      if (state.currentWorkspace) saveCurrentWorkspaceId(state.currentWorkspace.id);
    },
    setCurrentWorkspace: (state, action) => {
      state.currentWorkspace = getWorkspaceById(state.workspaces, action.payload);
      if (state.currentWorkspace) saveCurrentWorkspaceId(state.currentWorkspace.id);
    },
    upsertWorkspace: (state, action) => {
      const exists = state.workspaces.some((workspace) => workspace.id === action.payload.id);
      state.workspaces = exists
        ? state.workspaces.map((workspace) => (workspace.id === action.payload.id ? action.payload : workspace))
        : [action.payload, ...state.workspaces];
      state.currentWorkspace = action.payload;
      saveCurrentWorkspaceId(action.payload.id);
    },
    updateProject: (state, action) => {
      if (!state.currentWorkspace) return;
      state.currentWorkspace.projects = state.currentWorkspace.projects.map((project) =>
        project.id === action.payload.id ? action.payload : project,
      );
      syncWorkspace(state);
    },
    addProject: (state, action) => {
      if (!state.currentWorkspace) return;
      state.currentWorkspace.projects = [action.payload, ...state.currentWorkspace.projects];
      syncWorkspace(state);
    },
    updateTask: (state, action) => {
      if (!state.currentWorkspace) return;
      state.currentWorkspace.projects = state.currentWorkspace.projects.map((project) =>
        project.id === action.payload.projectId
          ? {
              ...project,
              tasks: project.tasks.map((task) => (task.id === action.payload.id ? action.payload : task)),
            }
          : project,
      );
      syncWorkspace(state);
    },
    addTask: (state, action) => {
      if (!state.currentWorkspace) return;
      state.currentWorkspace.projects = state.currentWorkspace.projects.map((project) =>
        project.id === action.payload.projectId
          ? { ...project, tasks: [action.payload, ...project.tasks] }
          : project,
      );
      syncWorkspace(state);
    },
    deleteTask: (state, action) => {
      if (!state.currentWorkspace) return;
      const ids = action.payload;
      state.currentWorkspace.projects = state.currentWorkspace.projects.map((project) => ({
        ...project,
        tasks: project.tasks.filter((task) => !ids.includes(task.id)),
      }));
      syncWorkspace(state);
    },
    addCommentToTask: (state, action) => {
      const { projectId, taskId, comment } = action.payload;
      if (!state.currentWorkspace) return;
      state.currentWorkspace.projects = state.currentWorkspace.projects.map((project) =>
        project.id === projectId
          ? {
              ...project,
              tasks: project.tasks.map((task) =>
                task.id === taskId ? { ...task, comments: [...(task.comments || []), comment] } : task,
              ),
            }
          : project,
      );
      syncWorkspace(state);
    },
    replaceProject: (state, action) => {
      if (!state.currentWorkspace) return;
      const exists = state.currentWorkspace.projects.some((project) => project.id === action.payload.id);
      state.currentWorkspace.projects = exists
        ? state.currentWorkspace.projects.map((project) => (project.id === action.payload.id ? action.payload : project))
        : [action.payload, ...state.currentWorkspace.projects];
      syncWorkspace(state);
    },
    resetWorkspaceState: () => initialState,
  },
});

export const {
  setLoading,
  setWorkspaceError,
  setWorkspaces,
  setCurrentWorkspace,
  upsertWorkspace,
  updateProject,
  addProject,
  updateTask,
  addTask,
  deleteTask,
  addCommentToTask,
  replaceProject,
  resetWorkspaceState,
} = workspaceSlice.actions;

export default workspaceSlice.reducer;
