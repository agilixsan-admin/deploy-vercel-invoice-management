/**
 * API Service for Authentication endpoints
 */
import apiClient from '../lib/apiClient';

export const authService = {
  async login(email, password) {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },

  async resetPassword(currentPassword, newPassword) {
    const response = await apiClient.post('/auth/reset-password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },

  /** Public: validate an invitation token. Returns { fullName, email, expiresAt }. */
  async verifyInvitation(token) {
    const response = await apiClient.get('/auth/invitation', {
      params: { token },
      skipAuth: true,
    });
    return response.data?.data ?? response.data;
  },

  /** Public: set the initial password using an invitation token. */
  async setPassword(token, password) {
    const response = await apiClient.post(
      '/auth/set-password',
      { token, password },
      { skipAuth: true },
    );
    return response.data;
  },

  async logout(refreshToken) {
    try {
      if (refreshToken) {
        await apiClient.post('/auth/logout', { refreshToken });
      }
    } catch (e) {
      console.warn('Logout request failed:', e);
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user_info');
    }
  },
};

