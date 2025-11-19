export interface MaterialDetails {
  [ingredient: string]: string; // e.g., "Chicken": "200g"
}

export interface VideoData {
  user_id: string;
  list_id: string;
  video_id: string;
  title: string;
  channel: string;
  video_url: string;
  thumbnail_url: string;
  description?: string; // Used for processing, might be truncated in UI
  material_tags_array: string[]; // Normalized tags for search
  material_details_json: MaterialDetails | string; // Detailed info
  createdAt: number;
}

export enum SyncStatus {
  IDLE = 'IDLE',
  URL_INPUT = 'URL_INPUT',
  ESTIMATING = 'ESTIMATING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}

export interface SyncProgress {
  totalVideos: number;
  processedVideos: number;
  estimatedTimeMinutes: number;
  currentVideoTitle?: string;
}