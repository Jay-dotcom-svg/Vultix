import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authAPI, TOKEN_STORAGE_KEY } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  useEffect(() => {
    const restoreSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await authAPI.getMe();
        setUser(data.user);
      } catch {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, [token]);

  const persistSession = useCallback((authData) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, authData.token);
    setToken(authData.token);
    setUser(authData.user);
    return authData.user;
  }, []);

  const register = useCallback(
    async (payload) => {
      const authData = await authAPI.register(payload);
      return persistSession(authData);
    },
    [persistSession]
  );

  const login = useCallback(
    async (payload) => {
      const authData = await authAPI.login(payload);
      return persistSession(authData);
    },
    [persistSession]
  );

  const updateProfile = useCallback(async (payload) => {
    const data = await authAPI.updateProfile(payload);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        register,
        login,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
