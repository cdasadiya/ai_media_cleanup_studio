export type UserRole = 'admin' | 'creator' | 'publisher' | 'guest';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type MediaType = 'image' | 'video';

export interface Job {
  id: string;
  userId: string;
  fileName: string;
  fileType: MediaType;
  fileSize: number;
  status: JobStatus;
  progress: number; // 0 to 100
  originalUrl: string;
  processedUrl?: string;
  watermarkCount?: number;
  createdAt: string;
  completedAt?: string;
  errorMessage?: string;
  metadata?: {
    width?: number;
    height?: number;
    duration?: number; // for video
    fps?: number;      // for video
    codec?: string;    // for video
  };
}

export interface AuditLog {
  id: string;
  userId?: string;
  userEmail?: string;
  action: string;
  timestamp: string;
  resourceId?: string;
  details: string;
  ip: string;
}

export interface ApiConfig {
  id: string;
  userId: string;
  key: string;
  name: string;
  createdAt: string;
}

export interface AiProviderConfig {
  provider: 'opencv' | 'yolo' | 'sam2' | 'lama' | 'propainter';
  name: string;
  enabled: boolean;
  modelVariant: string;
  threshold: number;
  concurrencyLimit: number;
}
