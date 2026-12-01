import { api } from './apiClient';

export interface VideoAuthor {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  bio?: string | null;
}

export interface VideoItem {
  id: string;
  title: string;
  description?: string | null;
  scriptureRef?: string | null;
  category: string;
  durationSeconds: number;
  thumbnailUrl?: string | null;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  visibility: 'PUBLIC' | 'COMMUNITY' | 'CELL' | 'PRIVATE';
  processingStatus?: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  moderationStatus?: 'MODERATION_PENDING' | 'APPROVED' | 'REJECTED' | 'NEEDS_REVIEW';
  isDraft?: boolean;
  createdAt: string;
  owner: VideoAuthor;
  isLiked?: boolean;
  isBookmarked?: boolean;
  savedAt?: string;
  community?: { id: string; name: string; slug: string } | null;
  cell?: { id: string; name: string } | null;
  captions?: Array<{ id: string; language: string; label: string; vttContent?: string }>;
  renditions?: Array<{ id: string; resolution: string; format: string }>;
}

export interface VideoFeedResponse {
  items: VideoItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface PlaybackInfo {
  videoId: string;
  playbackUrl: string;
  resolution: string;
  format: string;
  durationSeconds: number;
  captions: Array<{ language: string; label: string; vttContent?: string }>;
  thumbnails: Array<{ url: string; isDefault: boolean; timeOffsetSeconds: number }>;
  expiresInSeconds: number;
}

export interface VideoComment {
  id: string;
  content: string;
  createdAt: string;
  author: VideoAuthor;
  replies?: VideoComment[];
}

export const videosApi = {
  getFeed: (params: { type?: 'all' | 'following' | 'discover'; category?: string; cursor?: string; limit?: number; communityId?: string; cellId?: string } = {}) => {
    const searchParams = new URLSearchParams();
    if (params.type) searchParams.set('type', params.type);
    if (params.category && params.category !== 'All') searchParams.set('category', params.category);
    if (params.cursor) searchParams.set('cursor', params.cursor);
    if (params.limit) searchParams.set('limit', params.limit.toString());
    if (params.communityId) searchParams.set('communityId', params.communityId);
    if (params.cellId) searchParams.set('cellId', params.cellId);
    return api.get<VideoFeedResponse>(`/videos?${searchParams.toString()}`);
  },

  getMyVideos: (params: { cursor?: string; limit?: number } = {}) => {
    const searchParams = new URLSearchParams();
    if (params.cursor) searchParams.set('cursor', params.cursor);
    if (params.limit) searchParams.set('limit', params.limit.toString());
    return api.get<VideoFeedResponse>(`/videos/me?${searchParams.toString()}`);
  },

  getSavedVideos: (params: { cursor?: string; limit?: number } = {}) => {
    const searchParams = new URLSearchParams();
    if (params.cursor) searchParams.set('cursor', params.cursor);
    if (params.limit) searchParams.set('limit', params.limit.toString());
    return api.get<VideoFeedResponse>(`/videos/saved?${searchParams.toString()}`);
  },

  getVideoById: (videoId: string) => {
    return api.get<VideoItem>(`/videos/${videoId}`);
  },

  getPlaybackInfo: (videoId: string) => {
    return api.get<PlaybackInfo>(`/videos/${videoId}/playback`);
  },

  initiateUpload: (payload: {
    filename: string;
    mimeType: string;
    sizeBytes: number;
    title: string;
    description?: string;
    scriptureRef?: string;
    category?: string;
    visibility?: 'PUBLIC' | 'COMMUNITY' | 'CELL' | 'PRIVATE';
    communityId?: string;
    cellId?: string;
    isDraft?: boolean;
  }) => {
    return api.post<{ videoId: string; uploadUrl: string; storageKey: string; expiresInSeconds: number }>(
      '/videos/upload/initiate',
      payload,
    );
  },

  completeUpload: (
    videoId: string,
    payload: {
      checksumSha256?: string;
      durationSeconds?: number;
      width?: number;
      height?: number;
      transcript?: string;
      thumbnailUrl?: string;
    },
  ) => {
    return api.post<{ videoId: string; message: string; processingStatus: string }>(
      `/videos/upload/${videoId}/complete`,
      payload,
    );
  },

  updateVideo: (
    videoId: string,
    payload: {
      title?: string;
      description?: string;
      category?: string;
      scriptureRef?: string;
      visibility?: 'PUBLIC' | 'COMMUNITY' | 'CELL' | 'PRIVATE';
      thumbnailUrl?: string;
    },
  ) => {
    return api.patch<VideoItem>(`/videos/${videoId}`, payload);
  },

  deleteVideo: (videoId: string) => {
    return api.delete<{ message: string }>(`/videos/${videoId}`);
  },

  addReaction: (videoId: string, type: string = 'LIKE') => {
    return api.post<{ isLiked: boolean; likesCount: number; type?: string }>(
      `/videos/${videoId}/reactions`,
      { type },
    );
  },

  removeReaction: (videoId: string) => {
    return api.delete<{ isLiked: boolean; likesCount: number }>(`/videos/${videoId}/reactions`);
  },

  getComments: (videoId: string, cursor?: string) => {
    const q = cursor ? `?cursor=${cursor}` : '';
    return api.get<{ items: VideoComment[]; nextCursor: string | null; hasMore: boolean }>(
      `/videos/${videoId}/comments${q}`,
    );
  },

  addComment: (videoId: string, content: string, parentId?: string) => {
    return api.post<VideoComment>(`/videos/${videoId}/comments`, { content, parentId });
  },

  toggleBookmark: (videoId: string) => {
    return api.post<{ isBookmarked: boolean }>(`/videos/${videoId}/bookmark`);
  },

  shareVideo: (videoId: string, targetType: 'COMMUNITY' | 'CELL' | 'DIRECT', targetId?: string) => {
    return api.post(`/videos/${videoId}/share`, { targetType, targetId });
  },

  reportVideo: (videoId: string, reason: string, details?: string) => {
    return api.post<{ message: string; reportId: string }>(`/videos/${videoId}/report`, {
      reason,
      details,
    });
  },

  recordView: (videoId: string, watchDurationSeconds?: number, completed?: boolean) => {
    return api.post<{ counted: boolean; viewsCount: number }>(`/videos/${videoId}/view`, {
      watchDurationSeconds,
      completed,
    });
  },
};
