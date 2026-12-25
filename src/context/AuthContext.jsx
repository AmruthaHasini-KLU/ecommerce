import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { readFromStorage, writeToStorage } from '../utils/formatters';

const SESSION_KEY = 'swipetrack_auth_session_v1';
const USERS_KEY = 'swipetrack_registered_users_v1';

const DEFAULT_USERS = [
  {
    id: 'user-customer-1',
    name: 'Aarav Mehta',
    email: 'customer@swipetrack.in',
    password: 'Customer@123',
    role: 'customer',
    phone: '+91 98450 12345',
    address: '42 Indiranagar 100ft Rd, Bengaluru, Karnataka 560038',
    joinedAt: '2025-04-12',
  },
  {
    id: 'user-admin-1',
    name: 'Riya Sharma',
    email: 'admin@swipetrack.in',
    password: 'Admin@123',
    role: 'admin',
    phone: '+91 98201 55440',
    address: 'Tower B, Outer Ring Road, Bellandur, Bengaluru 560103',
    joinedAt: '2024-09-01',
  },
];

function sanitizeUser(userRecord) {
  if (!userRecord) return null;
  const { password: _omitted, ...safeUser } = userRecord;
  return safeUser;
}

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => {
    const stored = readFromStorage(USERS_KEY, null);
    return Array.isArray(stored) && stored.length > 0 ? stored : DEFAULT_USERS;
  });

  // Authentication state ("Who is the user?")
  const [user, setUser] = useState(() => readFromStorage(SESSION_KEY, null));

  useEffect(() => {
    writeToStorage(USERS_KEY, users);
  }, [users]);

  useEffect(() => {
    if (user) {
      writeToStorage(SESSION_KEY, user);
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [user]);

  const login = useCallback(
    (email, password) => {
      const normalized = String(email || '').trim().toLowerCase();
      const matched = users.find((u) => u.email.toLowerCase() === normalized);

      if (!matched) {
        return {
          success: false,
          error: 'No account found with that email. Try the demo credentials below.',
        };
      }
      if (matched.password !== password) {
        return {
          success: false,
          error: 'Incorrect password. Please double-check and try again.',
        };
      }

      const safeUser = sanitizeUser(matched);
      setUser(safeUser);
      return { success: true, user: safeUser };
    },
    [users]
  );

  const register = useCallback(
    ({ name, email, password, role = 'customer' }) => {
      const normalized = String(email || '').trim().toLowerCase();
      const exists = users.some((u) => u.email.toLowerCase() === normalized);

      if (exists) {
        return {
          success: false,
          error: 'An account with this email already exists. Please sign in instead.',
        };
      }

      const newUserRecord = {
        id: `user-${Date.now()}`,
        name: name.trim(),
        email: normalized,
        password,
        role: role === 'admin' ? 'admin' : 'customer',
        phone: '',
        address: '',
        joinedAt: new Date().toISOString().slice(0, 10),
      };

      setUsers((prev) => [...prev, newUserRecord]);
      const safeUser = sanitizeUser(newUserRecord);
      setUser(safeUser);
      return { success: true, user: safeUser };
    },
    [users]
  );

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    (updates) => {
      if (!user) return;
      const updatedSafe = {
        ...user,
        name: updates.name?.trim() || user.name,
        phone: updates.phone ?? user.phone,
        address: updates.address ?? user.address,
      };
      setUser(updatedSafe);
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, ...updatedSafe } : u))
      );
    },
    [user]
  );

  // Authorization helpers ("What can this user access?")
  const isAuthenticated = Boolean(user);
  const isAdmin = user?.role === 'admin';
  const hasRole = useCallback(
    (requiredRole) => Boolean(user && user.role === requiredRole),
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      isAdmin,
      hasRole,
      login,
      register,
      logout,
      updateProfile,
      demoAccounts: [
        { role: 'customer', email: 'customer@swipetrack.in', password: 'Customer@123', label: 'Customer Account' },
        { role: 'admin', email: 'admin@swipetrack.in', password: 'Admin@123', label: 'Admin Account' },
      ],
    }),
    [user, isAuthenticated, isAdmin, hasRole, login, register, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
