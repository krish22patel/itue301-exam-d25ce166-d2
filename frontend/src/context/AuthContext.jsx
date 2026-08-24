import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [employee, setEmployee] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for saved session
    const savedToken = localStorage.getItem('auth_token');
    const savedEmployee = localStorage.getItem('auth_employee');

    if (savedToken && savedEmployee) {
      try {
        const emp = JSON.parse(savedEmployee);
        setToken(savedToken);
        setEmployee(emp);
        setRole(emp.role);
      } catch (err) {
        console.error('Failed to parse stored user data');
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_employee');
      }
    }
    setLoading(false);
  }, []);

  const login = (userData, jwtToken) => {
    setEmployee(userData);
    setToken(jwtToken);
    setRole(userData.role);
    localStorage.setItem('auth_token', jwtToken);
    localStorage.setItem('auth_employee', JSON.stringify(userData));
  };

  const logout = () => {
    setEmployee(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_employee');
  };

  return (
    <AuthContext.Provider
      value={{
        employee,
        token,
        role,
        loading,
        login,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
