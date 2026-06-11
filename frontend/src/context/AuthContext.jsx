import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiBaseUrl } from '../config';

const AuthContext = createContext(null);
const tokenStorageKey = 'lockcraft_token';

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(tokenStorageKey));
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(localStorage.getItem(tokenStorageKey)));

  const isAuthenticated = Boolean(token && user);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setIsLoading(false);
      localStorage.removeItem(tokenStorageKey);
      return;
    }

    localStorage.setItem(tokenStorageKey, token);
    setIsLoading(true);

    fetch(`${apiBaseUrl}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(parseResponse)
      .then((data) => {
        setUser(data.user);
      })
      .catch(() => {
        localStorage.removeItem(tokenStorageKey);
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [token]);

  const register = async ({ name, email, password }) => {
    const data = await fetch(`${apiBaseUrl}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email, password }),
    }).then(parseResponse);

    setToken(data.token);
    setUser(data.user);
    localStorage.setItem(tokenStorageKey, data.token);
    return data.user;
  };

  const login = async ({ email, password }) => {
    const data = await fetch(`${apiBaseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    }).then(parseResponse);

    setToken(data.token);
    setUser(data.user);
    localStorage.setItem(tokenStorageKey, data.token);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem(tokenStorageKey);
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({
    token,
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
  }), [token, user, isLoading, isAuthenticated]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
