import { User, Job, AuditLog, ApiConfig, AiProviderConfig, UserRole, MediaType } from './types';

// Mock DB Initializer
const KEYS = {
  USERS: 'aimc_users',
  CURRENT_USER: 'aimc_current_user',
  JOBS: 'aimc_jobs',
  AUDIT_LOGS: 'aimc_audit_logs',
  API_KEYS: 'aimc_api_keys',
  AI_CONFIGS: 'aimc_ai_configs',
};

const DEFAULT_USERS: User[] = [
  { id: 'usr-1', email: 'creator@example.com', name: 'Sara Photographer', role: 'creator', createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString() },
  { id: 'usr-2', email: 'publisher@example.com', name: 'Media Publisher Inc', role: 'publisher', createdAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString() },
  { id: 'usr-3', email: 'admin@example.com', name: 'Super Admin', role: 'admin', createdAt: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString() }
];

const DEFAULT_AI_CONFIGS: AiProviderConfig[] = [
  { provider: 'opencv', name: 'OpenCV Inpainting (Fast)', enabled: true, modelVariant: 'Telea/NS', threshold: 0.85, concurrencyLimit: 10 },
  { provider: 'yolo', name: 'YOLO v8 Auto-Detect', enabled: true, modelVariant: 'yolov8x-watermark', threshold: 0.65, concurrencyLimit: 4 },
  { provider: 'sam2', name: 'SAM 2 (Segment Anything)', enabled: true, modelVariant: 'sam2-large', threshold: 0.75, concurrencyLimit: 2 },
  { provider: 'lama', name: 'LaMa Image Cleanup (Lossless)', enabled: true, modelVariant: 'lama-fourier', threshold: 0.90, concurrencyLimit: 5 },
  { provider: 'propainter', name: 'ProPainter Video Cleanup', enabled: true, modelVariant: 'propainter-v2', threshold: 0.70, concurrencyLimit: 1 }
];

const DEFAULT_AUDIT_LOGS = (userIds: { [email: string]: string }): AuditLog[] => [
  {
    id: 'log-1',
    userId: userIds['creator@example.com'],
    userEmail: 'creator@example.com',
    action: 'USER_LOGIN',
    timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    details: 'User logged in successfully via Email Auth',
    ip: '192.168.1.45'
  },
  {
    id: 'log-2',
    userId: userIds['creator@example.com'],
    userEmail: 'creator@example.com',
    action: 'JOB_COMPLETED',
    timestamp: new Date(Date.now() - 1.8 * 3600 * 1000).toISOString(),
    resourceId: 'job-101',
    details: 'Image cleanup job completed successfully: watermark_cleaned_1.png',
    ip: '192.168.1.45'
  },
  {
    id: 'log-3',
    userId: userIds['admin@example.com'],
    userEmail: 'admin@example.com',
    action: 'PROVIDER_UPDATE',
    timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    details: 'AI Provider settings updated for ProPainter Video Cleanup',
    ip: '10.0.0.12'
  }
];

const DEFAULT_JOBS = (userIds: { [email: string]: string }): Job[] => [
  {
    id: 'job-101',
    userId: userIds['creator@example.com'] || 'usr-1',
    fileName: 'campaign_banner_draft.png',
    fileType: 'image',
    fileSize: 4.2 * 1024 * 1024,
    status: 'completed',
    progress: 100,
    originalUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800',
    processedUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800', // same placeholder but acts as processed
    watermarkCount: 3,
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000 + 12000).toISOString(),
    metadata: { width: 1920, height: 1080 }
  },
  {
    id: 'job-102',
    userId: userIds['creator@example.com'] || 'usr-1',
    fileName: 'product_showcase_shutterstock.jpg',
    fileType: 'image',
    fileSize: 2.1 * 1024 * 1024,
    status: 'completed',
    progress: 100,
    originalUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
    processedUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
    watermarkCount: 1,
    createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000 + 8000).toISOString(),
    metadata: { width: 1200, height: 800 }
  },
  {
    id: 'job-103',
    userId: userIds['creator@example.com'] || 'usr-1',
    fileName: 'raw_nature_footage.mp4',
    fileType: 'video',
    fileSize: 184 * 1024 * 1024,
    status: 'completed',
    progress: 100,
    originalUrl: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4',
    processedUrl: 'https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4',
    createdAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 6 * 3600 * 1000 + 45000).toISOString(),
    metadata: { width: 1920, height: 1080, duration: 15, fps: 30, codec: 'h264' }
  },
  {
    id: 'job-104',
    userId: userIds['creator@example.com'] || 'usr-1',
    fileName: 'corrupted_sample.png',
    fileType: 'image',
    fileSize: 550 * 1024,
    status: 'failed',
    progress: 45,
    originalUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800',
    errorMessage: 'AI engine timeout: LaMa provider failed to allocate enough GPU VRAM.',
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    metadata: { width: 800, height: 800 }
  }
];

export const initDb = () => {
  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(DEFAULT_USERS));
  }
  const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS)!);
  const userIds = users.reduce((acc, u) => ({ ...acc, [u.email]: u.id }), {} as { [email: string]: string });

  if (!localStorage.getItem(KEYS.JOBS)) {
    localStorage.setItem(KEYS.JOBS, JSON.stringify(DEFAULT_JOBS(userIds)));
  }
  if (!localStorage.getItem(KEYS.AI_CONFIGS)) {
    localStorage.setItem(KEYS.AI_CONFIGS, JSON.stringify(DEFAULT_AI_CONFIGS));
  }
  if (!localStorage.getItem(KEYS.AUDIT_LOGS)) {
    localStorage.setItem(KEYS.AUDIT_LOGS, JSON.stringify(DEFAULT_AUDIT_LOGS(userIds)));
  }
  if (!localStorage.getItem(KEYS.API_KEYS)) {
    localStorage.setItem(KEYS.API_KEYS, JSON.stringify([]));
  }
};

// Execute initialization if localStorage is defined (e.g. client-side or mocked)
if (typeof localStorage !== 'undefined') {
  initDb();
}

export const db = {
  // Auth Functions
  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem(KEYS.CURRENT_USER);
    return userStr ? JSON.parse(userStr) : null;
  },

  login: (email: string, role: UserRole = 'creator'): User => {
    const users: User[] = JSON.parse(localStorage.getItem(KEYS.USERS)!);
    let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      // Auto register for convenience
      const name = email.split('@')[0].replace('.', ' ');
      const formattedName = name.charAt(0).toUpperCase() + name.slice(1);
      user = {
        id: 'usr-' + Math.random().toString(36).substr(2, 9),
        email,
        name: formattedName,
        role,
        createdAt: new Date().toISOString()
      };
      users.push(user);
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    }

    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    db.logAudit(user.id, user.email, 'USER_LOGIN', `User logged in as ${user.role}`, '127.0.0.1');
    return user;
  },

  logout: () => {
    const user = db.getCurrentUser();
    if (user) {
      db.logAudit(user.id, user.email, 'USER_LOGOUT', `User logged out`, '127.0.0.1');
    }
    localStorage.removeItem(KEYS.CURRENT_USER);
  },

  // Job Functions
  getJobs: (userId: string): Job[] => {
    const jobs: Job[] = JSON.parse(localStorage.getItem(KEYS.JOBS) || '[]');
    // Admins see all jobs, others see only theirs
    const user = db.getCurrentUser();
    if (user?.role === 'admin') {
      return jobs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
    return jobs
      .filter(j => j.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  createJob: (userId: string, fileName: string, fileType: MediaType, fileSize: number, originalUrl: string, metadata?: Job['metadata']): Job => {
    const jobs: Job[] = JSON.parse(localStorage.getItem(KEYS.JOBS) || '[]');
    const newJob: Job = {
      id: 'job-' + Math.random().toString(36).substr(2, 9),
      userId,
      fileName,
      fileType,
      fileSize,
      status: 'pending',
      progress: 0,
      originalUrl,
      createdAt: new Date().toISOString(),
      metadata
    };
    jobs.push(newJob);
    localStorage.setItem(KEYS.JOBS, JSON.stringify(jobs));
    const user = db.getCurrentUser();
    db.logAudit(userId, user?.email || '', 'JOB_CREATED', `Job uploaded: ${fileName} (${fileType})`, '127.0.0.1', newJob.id);
    return newJob;
  },

  updateJob: (jobId: string, updates: Partial<Job>): Job => {
    const jobs: Job[] = JSON.parse(localStorage.getItem(KEYS.JOBS) || '[]');
    const index = jobs.findIndex(j => j.id === jobId);
    if (index === -1) throw new Error('Job not found');

    const updatedJob = { ...jobs[index], ...updates };
    jobs[index] = updatedJob;
    localStorage.setItem(KEYS.JOBS, JSON.stringify(jobs));

    // Log completion/failures
    if (updates.status === 'completed') {
      db.logAudit(updatedJob.userId, '', 'JOB_COMPLETED', `Job completed: ${updatedJob.fileName}`, '127.0.0.1', jobId);
    } else if (updates.status === 'failed') {
      db.logAudit(updatedJob.userId, '', 'JOB_FAILED', `Job failed: ${updatedJob.fileName}. Error: ${updates.errorMessage}`, '127.0.0.1', jobId);
    }

    return updatedJob;
  },

  deleteJob: (jobId: string) => {
    const jobs: Job[] = JSON.parse(localStorage.getItem(KEYS.JOBS) || '[]');
    const filtered = jobs.filter(j => j.id !== jobId);
    localStorage.setItem(KEYS.JOBS, JSON.stringify(filtered));
    const user = db.getCurrentUser();
    db.logAudit(user?.id || '', user?.email || '', 'JOB_DELETED', `Deleted job ${jobId}`, '127.0.0.1', jobId);
  },

  clearJobs: (userId: string) => {
    const jobs: Job[] = JSON.parse(localStorage.getItem(KEYS.JOBS) || '[]');
    const user = db.getCurrentUser();
    if (user?.role === 'admin') {
      localStorage.setItem(KEYS.JOBS, JSON.stringify([]));
    } else {
      const filtered = jobs.filter(j => j.userId !== userId);
      localStorage.setItem(KEYS.JOBS, JSON.stringify(filtered));
    }
    db.logAudit(userId, user?.email || '', 'JOBS_CLEARED', 'Cleared job library', '127.0.0.1');
  },

  // Audit Logs
  getAuditLogs: (): AuditLog[] => {
    const logs: AuditLog[] = JSON.parse(localStorage.getItem(KEYS.AUDIT_LOGS) || '[]');
    return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },

  logAudit: (userId: string, email: string, action: string, details: string, ip: string = '127.0.0.1', resourceId?: string) => {
    const logs: AuditLog[] = JSON.parse(localStorage.getItem(KEYS.AUDIT_LOGS) || '[]');
    const newLog: AuditLog = {
      id: 'log-' + Math.random().toString(36).substr(2, 9),
      userId,
      userEmail: email || 'system@aimedia.io',
      action,
      timestamp: new Date().toISOString(),
      details,
      ip,
      resourceId
    };
    logs.push(newLog);
    // Keep max 200 logs
    if (logs.length > 200) logs.shift();
    localStorage.setItem(KEYS.AUDIT_LOGS, JSON.stringify(logs));
  },

  // API Configs
  getApiKeys: (userId: string): ApiConfig[] => {
    const keys: ApiConfig[] = JSON.parse(localStorage.getItem(KEYS.API_KEYS) || '[]');
    return keys.filter(k => k.userId === userId);
  },

  createApiKey: (userId: string, name: string): ApiConfig => {
    const keys: ApiConfig[] = JSON.parse(localStorage.getItem(KEYS.API_KEYS) || '[]');
    const newKey: ApiConfig = {
      id: 'key-' + Math.random().toString(36).substr(2, 9),
      userId,
      name,
      key: 'amcs_live_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
      createdAt: new Date().toISOString()
    };
    keys.push(newKey);
    localStorage.setItem(KEYS.API_KEYS, JSON.stringify(keys));
    const user = db.getCurrentUser();
    db.logAudit(userId, user?.email || '', 'API_KEY_CREATED', `Generated API Key: "${name}"`, '127.0.0.1', newKey.id);
    return newKey;
  },

  revokeApiKey: (keyId: string) => {
    const keys: ApiConfig[] = JSON.parse(localStorage.getItem(KEYS.API_KEYS) || '[]');
    const key = keys.find(k => k.id === keyId);
    const filtered = keys.filter(k => k.id !== keyId);
    localStorage.setItem(KEYS.API_KEYS, JSON.stringify(filtered));
    const user = db.getCurrentUser();
    if (key) {
      db.logAudit(key.userId, user?.email || '', 'API_KEY_REVOKED', `Revoked API Key: "${key.name}"`, '127.0.0.1', keyId);
    }
  },

  // AI Configurations
  getAiConfigs: (): AiProviderConfig[] => {
    return JSON.parse(localStorage.getItem(KEYS.AI_CONFIGS) || '[]');
  },

  updateAiConfig: (provider: string, updates: Partial<AiProviderConfig>) => {
    const configs: AiProviderConfig[] = JSON.parse(localStorage.getItem(KEYS.AI_CONFIGS) || '[]');
    const idx = configs.findIndex(c => c.provider === provider);
    if (idx !== -1) {
      configs[idx] = { ...configs[idx], ...updates };
      localStorage.setItem(KEYS.AI_CONFIGS, JSON.stringify(configs));
      const user = db.getCurrentUser();
      db.logAudit(user?.id || 'system', user?.email || 'system', 'PROVIDER_UPDATE', `Updated ${provider} provider settings`, '127.0.0.1');
    }
  }
};
