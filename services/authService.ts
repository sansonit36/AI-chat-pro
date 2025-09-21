import { User, SubscriptionStatus, UserRole } from '../types';

const USERS_KEY = 'ai_chart_pro_users';
const SESSION_KEY = 'ai_chart_pro_session';

// Helper to get users from localStorage
const getUsers = (): User[] => {
  const usersJson = localStorage.getItem(USERS_KEY);
  if (usersJson) {
    return JSON.parse(usersJson);
  }
  
  // Initialize with a default admin user if no users exist
  const adminUser: User = {
    id: 'admin-user-01',
    email: 'admin@aichartpro.com',
    passwordHash: 'adminpassword',
    subscriptionStatus: 'Pro',
    role: 'admin',
  };
  const defaultUsers = [adminUser];
  localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
  return defaultUsers;
};

// Helper to save users to localStorage
const saveUsers = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// --- Public API ---

export const register = (email: string, password: string): User | null => {
  const users = getUsers();
  const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (existingUser) {
    return null; // User already exists
  }

  const newUser: User = {
    id: new Date().toISOString(),
    email: email.toLowerCase(),
    passwordHash: password, // In a real app, hash this!
    subscriptionStatus: 'Free',
    role: 'user',
  };

  users.push(newUser);
  saveUsers(users);

  // Automatically log in after registration
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
  return newUser;
};

export const login = (email: string, password: string): User | null => {
  const users = getUsers();
  const user = users.find(
    u => u.email.toLowerCase() === email.toLowerCase() && u.passwordHash === password
  );

  if (user) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  }

  return null;
};

export const logout = () => {
  sessionStorage.removeItem(SESSION_KEY);
};

export const getCurrentUser = (): User | null => {
  const userJson = sessionStorage.getItem(SESSION_KEY);
  if (!userJson) return null;
  
  try {
    return JSON.parse(userJson);
  } catch (error) {
    return null;
  }
};

export const updateSubscriptionStatus = (userId: string, status: SubscriptionStatus): User | null => {
    return updateUser(userId, { subscriptionStatus: status });
};

export const getAllUsers = (): User[] => {
    return getUsers();
};

export const updateUser = (userId: string, updates: Partial<Pick<User, 'subscriptionStatus' | 'role'>>): User | null => {
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
        return null;
    }

    const updatedUser = { ...users[userIndex], ...updates };
    users[userIndex] = updatedUser;
    saveUsers(users);

    const currentUser = getCurrentUser();
    if (currentUser && currentUser.id === userId) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser));
        return updatedUser;
    }
    
    return users[userIndex];
};