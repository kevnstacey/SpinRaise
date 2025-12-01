
import { UserRole } from '../types';

const AUTH_KEY = 'spinraise_auth_session';

interface AuthSession {
  role: UserRole;
  name: string;
  token: string;
}

// Simple mock auth service
export const authService = {
  login: (password: string): boolean => {
    if (password === 'super') {
      const session: AuthSession = {
        role: 'super_admin',
        name: 'Kevin (Platform Owner)',
        token: 'mock-super-token'
      };
      localStorage.setItem(AUTH_KEY, JSON.stringify(session));
      return true;
    }
    
    if (password === 'admin' || password === 'demo123') {
       const session: AuthSession = {
        role: 'nonprofit_admin',
        name: 'Event Staff',
        token: 'mock-admin-token'
      };
      localStorage.setItem(AUTH_KEY, JSON.stringify(session));
      return true;
    }
    return false;
  },

  logout: () => {
    localStorage.removeItem(AUTH_KEY);
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem(AUTH_KEY);
  },

  getUser: (): AuthSession | null => {
    const data = localStorage.getItem(AUTH_KEY);
    return data ? JSON.parse(data) : null;
  },
  
  isSuperAdmin: (): boolean => {
      const user = authService.getUser();
      return user?.role === 'super_admin';
  }
};
