import { createContext, useCallback, useContext, useState } from 'react';

const AuthContext = createContext(null);

// Each role has its own home. An admin must not land on My Parcels:
// that endpoint only allows customers, so the page would show an error.
export function homeFor(role) {
  if (role === 'agent') return '/agent';
  if (role === 'admin') return '/admin';
  return '/my-parcels';
}

const STORAGE_KEY = 'swiftparcel-auth';
const LOGGED_OUT = { customer: null, token: null, role: null };

// Restores the session after a page refresh.
function readStoredAuth() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || LOGGED_OUT;
  } catch {
    return LOGGED_OUT;
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  // Called with the customer object and JWT returned by POST /auth/login.
  const login = useCallback((customer, token) => {
    const next = { customer, token, role: customer.role };
    setAuth(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const logout = useCallback(() => {
    setAuth(LOGGED_OUT);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>
  );
}

// Gives any component { customer, token, role, login, logout }.
export function useAuth() {
  return useContext(AuthContext);
}
