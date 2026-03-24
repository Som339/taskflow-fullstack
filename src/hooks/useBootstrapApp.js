import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../lib/api';
import { setLoading, setWorkspaceError, setWorkspaces } from '../features/workspaceSlice';
import { useAuth } from '../context/AuthContext';

export function useBootstrapApp() {
  const dispatch = useDispatch();
  const { isAuthenticated } = useAuth();
  const initialized = useSelector((state) => state.workspace.initialized);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (initialized) return;
    dispatch(setLoading(true));
    api.listWorkspaces()
      .then((res) => dispatch(setWorkspaces(res.workspaces || [])))
      .catch((error) => dispatch(setWorkspaceError(error.message)));
  }, [dispatch, initialized, isAuthenticated]);
}
