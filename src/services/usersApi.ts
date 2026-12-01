import { apiRequest } from './apiClient';

export interface BackendUserProfile {
  id: string;
  username: string;
  profile?: {
    id?: string;
    displayName?: string;
    bio?: string | null;
    avatarUrl?: string | null;
    bannerUrl?: string | null;
    location?: string | null;
    church?: string | null;
    cellRole?: string | null;
    testimony?: string | null;
    favoriteVerse?: string | null;
    isPrivate?: boolean;
    createdAt?: string;
    updatedAt?: string;
  } | null;
  roles?: string[];
  stats?: {
    followers: number;
    following: number;
    posts: number;
  };
  isFollowing?: boolean;
}

export const usersApi = {
  getProfileByUsername: async (username: string): Promise<BackendUserProfile> => {
    return apiRequest(`/profiles/${encodeURIComponent(username)}`, { skipSessionExpiry: true });
  },

  getMyProfile: async (): Promise<BackendUserProfile> => {
    return apiRequest('/profiles/me', { skipSessionExpiry: true });
  },

  updateMyProfile: async (data: {
    displayName?: string;
    bio?: string;
    avatarUrl?: string;
    bannerUrl?: string;
    location?: string;
    church?: string;
    cellRole?: string;
    testimony?: string;
    favoriteVerse?: string;
  }): Promise<any> => {
    return apiRequest('/profiles/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  toggleFollow: async (userId: string): Promise<{ following: boolean }> => {
    return apiRequest(`/users/${userId}/follow`, {
      method: 'POST',
    });
  },

  searchUsers: async (query: string): Promise<BackendUserProfile[]> => {
    return apiRequest(`/users/search?q=${encodeURIComponent(query)}`);
  },
};
