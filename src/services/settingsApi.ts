import { apiRequest } from './apiClient';

export interface ActiveSession {
  id: string;
  deviceName?: string;
  deviceType?: string;
  browser?: string;
  operatingSystem?: string;
  ipAddress?: string;
  isCurrent?: boolean;
  lastActivityAt: string;
  createdAt: string;
}

export interface NotificationPreferences {
  emailNotifications: boolean;
  pushNotifications: boolean;
  inAppNotifications: boolean;
  prayerUpdates: boolean;
  cellAlerts: boolean;
  messageAlerts: boolean;
  commentAlerts?: boolean;
  reactionAlerts?: boolean;
  announcementAlerts?: boolean;
}

export interface UserSecurityStatus {
  twoFactorEnabled: boolean;
  emailVerified: boolean;
  activeSessionsCount: number;
  lastPasswordChange?: string;
}

export const settingsApi = {
  // ==========================================
  // 1. Account Settings
  // ==========================================
  checkUsernameAvailability: async (username: string): Promise<{ available: boolean; reason?: string }> => {
    return apiRequest(`/usernames/availability?username=${encodeURIComponent(username)}`);
  },

  updateUsername: async (newUsername: string): Promise<{ success: boolean; username: string }> => {
    return apiRequest('/profiles/me/username', {
      method: 'PATCH',
      body: JSON.stringify({ username: newUsername })
    });
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<{ success: boolean }> => {
    return apiRequest('/auth/change-password', {
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword })
    });
  },

  deactivateAccount: async (password: string, reason?: string): Promise<{ success: boolean }> => {
    return apiRequest('/profiles/me/deactivate', {
      method: 'POST',
      body: JSON.stringify({ password, reason })
    });
  },

  deleteAccount: async (password: string, confirmationCode?: string): Promise<{ success: boolean }> => {
    return apiRequest('/profiles/me', {
      method: 'DELETE',
      body: JSON.stringify({ password, confirmationCode })
    });
  },

  // ==========================================
  // 2. Security Settings
  // ==========================================
  getSessions: async (): Promise<ActiveSession[]> => {
    return apiRequest('/sessions');
  },

  revokeSession: async (sessionId: string): Promise<{ success: boolean }> => {
    return apiRequest(`/sessions/${sessionId}`, {
      method: 'DELETE'
    });
  },

  revokeAllOtherSessions: async (): Promise<{ success: boolean; revokedCount?: number }> => {
    return apiRequest('/sessions', {
      method: 'DELETE'
    });
  },

  enrollMfa: async (): Promise<{ secret: string; qrCodeUrl: string }> => {
    return apiRequest('/auth/mfa/enroll', {
      method: 'POST'
    });
  },

  verifyMfa: async (token: string): Promise<{ success: boolean }> => {
    return apiRequest('/auth/mfa/verify', {
      method: 'POST',
      body: JSON.stringify({ token })
    });
  },

  disableMfa: async (password: string): Promise<{ success: boolean }> => {
    return apiRequest('/auth/mfa/disable', {
      method: 'POST',
      body: JSON.stringify({ password })
    });
  },

  // ==========================================
  // 3. Notifications
  // ==========================================
  getNotificationPreferences: async (): Promise<NotificationPreferences> => {
    return apiRequest('/notifications/preferences');
  },

  updateNotificationPreferences: async (
    prefs: Partial<NotificationPreferences>
  ): Promise<NotificationPreferences> => {
    return apiRequest('/notifications/preferences', {
      method: 'PATCH',
      body: JSON.stringify(prefs)
    });
  },

  // ==========================================
  // 4. Privacy & Audience
  // ==========================================
  updatePrivacySettings: async (settings: {
    isPrivate?: boolean;
    allowDirectMessages?: boolean;
    allowPrayerRequests?: boolean;
  }): Promise<any> => {
    return apiRequest('/profiles/me', {
      method: 'PATCH',
      body: JSON.stringify(settings)
    });
  },

  getBlockedUsers: async (): Promise<any[]> => {
    return apiRequest('/users/blocked');
  },

  unblockUser: async (userId: string): Promise<{ success: boolean }> => {
    return apiRequest(`/users/${userId}/block`, {
      method: 'POST'
    });
  },

  // ==========================================
  // 5. Data & Export
  // ==========================================
  requestDataExport: async (): Promise<{ exportId: string; status: string; estimatedTime: string }> => {
    return apiRequest('/profiles/me/export', {
      method: 'POST'
    });
  }
};
