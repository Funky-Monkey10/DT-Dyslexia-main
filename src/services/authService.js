// Django Authentication Service (replaces Supabase)

const API_URL = 'http://127.0.0.1:8000/api';

export const authService = {
  /**
   * Login with username and password
   */
  async login(username, password) {
    try {
      console.log('[Auth] Attempting login for:', username);
      const response = await fetch(`${API_URL}/auth/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();
      console.log('[Auth] Login response:', response.status, data);

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // Store token in localStorage
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('profile', JSON.stringify(data.profile));

      console.log('[Auth] Login successful, token stored');
      return { data, error: null };
    } catch (error) {
      console.error('[Auth] Login error:', error);
      return { data: null, error: error.message };
    }
  },

  /**
   * Register new user
   */
  async register(username, password, email) {
    try {
      console.log('[Auth] Attempting registration for:', username);
      const response = await fetch(`${API_URL}/auth/register/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          username, 
          password,
          email: email || `${username}@dyslearn.local`
        }),
      });

      const data = await response.json();
      console.log('[Auth] Register response:', response.status, data);

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      // Store token in localStorage
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('profile', JSON.stringify(data.profile));

      console.log('[Auth] Registration successful, token stored');
      return { data, error: null };
    } catch (error) {
      console.error('[Auth] Registration error:', error);
      return { data: null, error: error.message };
    }
  },

  /**
   * Logout user
   */
  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    localStorage.removeItem('profile');
  },

  /**
   * Get current user from localStorage
   */
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    const profileStr = localStorage.getItem('profile');
    const token = localStorage.getItem('auth_token');

    if (!userStr || !profileStr || !token) {
      return null;
    }

    return {
      user: JSON.parse(userStr),
      profile: JSON.parse(profileStr),
      token
    };
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return !!localStorage.getItem('auth_token');
  },

  /**
   * Get auth token
   */
  getToken() {
    return localStorage.getItem('auth_token');
  }
};
