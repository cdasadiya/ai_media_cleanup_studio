import { describe, it, expect, beforeEach } from 'vitest';

// Mock localStorage for Vitest Node environment
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value.toString(); },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; }
  };
})();
Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock, writable: true });

import { db, initDb } from '../db';

describe('Local Database System Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    initDb();
  });

  it('should initialize database with default admin and creator users', () => {
    const usersStr = localStorage.getItem('aimc_users');
    expect(usersStr).toBeDefined();
    
    const users = JSON.parse(usersStr!);
    expect(users.length).toBeGreaterThanOrEqual(3);
    expect(users.some((u: any) => u.email === 'creator@example.com')).toBe(true);
    expect(users.some((u: any) => u.email === 'admin@example.com')).toBe(true);
  });

  it('should sign in user and log session audit trail', () => {
    const user = db.login('test_dev@example.com', 'creator');
    expect(user.email).toBe('test_dev@example.com');
    expect(user.role).toBe('creator');

    const currentUser = db.getCurrentUser();
    expect(currentUser).not.toBeNull();
    expect(currentUser?.email).toBe('test_dev@example.com');

    // Verify audit log registration
    const logs = db.getAuditLogs();
    expect(logs.some(log => log.action === 'USER_LOGIN' && log.userEmail === 'test_dev@example.com')).toBe(true);
  });

  it('should manage job lifecycle (create, update progress, complete)', () => {
    const user = db.login('creator@example.com', 'creator');
    const job = db.createJob(
      user.id,
      'test_photo.png',
      'image',
      1024 * 1024,
      'http://dummy.url/test_photo.png'
    );

    expect(job.fileName).toBe('test_photo.png');
    expect(job.status).toBe('pending');
    expect(job.progress).toBe(0);

    // Update status to processing
    db.updateJob(job.id, { status: 'processing', progress: 40 });
    let jobs = db.getJobs(user.id);
    let updatedJob = jobs.find(j => j.id === job.id);
    expect(updatedJob?.status).toBe('processing');
    expect(updatedJob?.progress).toBe(40);

    // Mark job completed
    db.updateJob(job.id, { status: 'completed', progress: 100, processedUrl: 'http://dummy.url/cleaned_photo.png' });
    jobs = db.getJobs(user.id);
    updatedJob = jobs.find(j => j.id === job.id);
    expect(updatedJob?.status).toBe('completed');
    expect(updatedJob?.progress).toBe(100);
    expect(updatedJob?.processedUrl).toBe('http://dummy.url/cleaned_photo.png');
  });

  it('should generate and revoke API Key tokens', () => {
    const user = db.login('creator@example.com', 'creator');
    const apiKey = db.createApiKey(user.id, 'Production Worker');

    expect(apiKey.name).toBe('Production Worker');
    expect(apiKey.key).toContain('amcs_live_');

    let keys = db.getApiKeys(user.id);
    expect(keys.length).toBe(1);
    expect(keys[0].name).toBe('Production Worker');

    // Revoke Key
    db.revokeApiKey(apiKey.id);
    keys = db.getApiKeys(user.id);
    expect(keys.length).toBe(0);
  });

  it('should allow admin configurations overrides', () => {
    db.login('admin@example.com', 'admin');
    
    let configs = db.getAiConfigs();
    const lamaConfig = configs.find(c => c.provider === 'lama');
    expect(lamaConfig?.enabled).toBe(true);

    // Disable LaMa model
    db.updateAiConfig('lama', { enabled: false, modelVariant: 'lama-v2-local', threshold: 0.99 });
    
    configs = db.getAiConfigs();
    const updatedLama = configs.find(c => c.provider === 'lama');
    expect(updatedLama?.enabled).toBe(false);
    expect(updatedLama?.modelVariant).toBe('lama-v2-local');
    expect(updatedLama?.threshold).toBe(0.99);
  });
});
