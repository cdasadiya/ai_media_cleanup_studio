import { describe, it, expect } from 'vitest';

// Validations helper matching PRD specs
export const validateFile = (fileName: string, fileSize: number, fileType: 'image' | 'video') => {
  const extension = fileName.substring(fileName.lastIndexOf('.')).toLowerCase();
  
  const allowedImageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.tiff', '.bmp', '.heic', '.avif'];
  const allowedVideoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.mpeg', '.m4v'];

  const MAX_IMAGE_SIZE = 100 * 1024 * 1024; // 100MB
  const MAX_VIDEO_SIZE = 10 * 1024 * 1024 * 1024; // 10GB

  if (fileType === 'image') {
    if (!allowedImageExtensions.includes(extension)) {
      return { valid: false, error: `Unsupported image format: ${extension}` };
    }
    if (fileSize > MAX_IMAGE_SIZE) {
      return { valid: false, error: 'Image size exceeds maximum limit of 100MB.' };
    }
  } else if (fileType === 'video') {
    if (!allowedVideoExtensions.includes(extension)) {
      return { valid: false, error: `Unsupported video format: ${extension}` };
    }
    if (fileSize > MAX_VIDEO_SIZE) {
      return { valid: false, error: 'Video size exceeds maximum limit of 10GB.' };
    }
  }

  return { valid: true };
};

describe('File Constraint Validations Tests', () => {
  it('should validate allowed image files successfully', () => {
    expect(validateFile('banner.png', 5 * 1024 * 1024, 'image').valid).toBe(true);
    expect(validateFile('raw_capture.HEIC', 45 * 1024 * 1024, 'image').valid).toBe(true);
    expect(validateFile('product.webp', 1 * 1024 * 1024, 'image').valid).toBe(true);
  });

  it('should reject unsupported image formats', () => {
    const res = validateFile('unsupported_vector.svg', 1024, 'image');
    expect(res.valid).toBe(false);
    expect(res.error).toContain('Unsupported image format');
  });

  it('should reject images exceeding 100MB', () => {
    const res = validateFile('huge_raw.png', 101 * 1024 * 1024, 'image');
    expect(res.valid).toBe(false);
    expect(res.error).toContain('Image size exceeds maximum limit');
  });

  it('should validate allowed video files successfully', () => {
    expect(validateFile('clip.mp4', 1.2 * 1024 * 1024 * 1024, 'video').valid).toBe(true);
    expect(validateFile('movie.mkv', 8 * 1024 * 1024 * 1024, 'video').valid).toBe(true);
  });

  it('should reject unsupported video formats', () => {
    const res = validateFile('flash_recording.swf', 40 * 1024 * 1024, 'video');
    expect(res.valid).toBe(false);
    expect(res.error).toContain('Unsupported video format');
  });

  it('should reject videos exceeding 10GB', () => {
    const res = validateFile('raw_film.mp4', 11 * 1024 * 1024 * 1024, 'video');
    expect(res.valid).toBe(false);
    expect(res.error).toContain('Video size exceeds maximum limit');
  });
});
