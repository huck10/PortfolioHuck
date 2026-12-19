import { supabase } from './supabase';

export type StorageBucketId =
  | 'project-thumbnails'
  | 'project-screenshots'
  | 'gameplay-videos'
  | 'achievement-certificates'
  | 'profile-images';

interface BucketConstraint {
  maxBytes: number;
  maxLabel: string;
  allowedMimeTypes: string[];
  allowedExtensions: string[];
}

export const STORAGE_BUCKETS: Record<StorageBucketId, BucketConstraint> = {
  'project-thumbnails': {
    maxBytes: 5 * 1024 * 1024,
    maxLabel: '5 MB',
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.avif'],
  },
  'project-screenshots': {
    maxBytes: 10 * 1024 * 1024,
    maxLabel: '10 MB',
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.avif'],
  },
  'gameplay-videos': {
    maxBytes: 50 * 1024 * 1024,
    maxLabel: '50 MB',
    allowedMimeTypes: ['video/mp4', 'video/webm'],
    allowedExtensions: ['.mp4', '.webm'],
  },
  'achievement-certificates': {
    maxBytes: 10 * 1024 * 1024,
    maxLabel: '10 MB',
    allowedMimeTypes: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'],
    allowedExtensions: ['.pdf', '.jpg', '.jpeg', '.png', '.webp'],
  },
  'profile-images': {
    maxBytes: 5 * 1024 * 1024,
    maxLabel: '5 MB',
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.avif'],
  },
};

export function validateStorageFile(
  bucket: StorageBucketId,
  file: File
): { valid: true } | { valid: false; reason: string } {
  const rules = STORAGE_BUCKETS[bucket];
  if (!rules) {
    return { valid: false, reason: 'Unsupported storage bucket.' };
  }

  if (file.size <= 0) {
    return { valid: false, reason: 'Selected file is empty.' };
  }

  if (file.size > rules.maxBytes) {
    return {
      valid: false,
      reason: `File exceeds the ${rules.maxLabel} size limit for ${bucket}.`,
    };
  }

  const lowerName = file.name.toLowerCase();
  const hasValidExt = rules.allowedExtensions.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = rules.allowedMimeTypes.includes(file.type);

  if (!hasValidExt || !hasValidMime) {
    return {
      valid: false,
      reason: `Unsupported file format. Allowed: ${rules.allowedExtensions.join(', ')}.`,
    };
  }

  return { valid: true };
}

function sanitizeFileSegment(input: string): string {
  return input
    .replace(/\.\./g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

/**
 * Uploads an asset to a configured Supabase Storage bucket (enforced by admin RLS).
 */
export async function uploadStorageAsset(
  bucket: StorageBucketId,
  file: File,
  folder = ''
): Promise<{ path: string; publicUrl: string }> {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }

  const validation = validateStorageFile(bucket, file);
  if (!validation.valid) {
    throw new Error(validation.reason);
  }

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) {
    throw new Error('Authentication required to upload assets.');
  }

  const safeFolder = folder ? `${sanitizeFileSegment(folder)}/` : '';
  const safeName = sanitizeFileSegment(file.name) || 'asset';
  const objectPath = `${safeFolder}${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage.from(bucket).upload(objectPath, file, {
    cacheControl: '3600',
    contentType: file.type,
    upsert: false,
  });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  return {
    path: objectPath,
    publicUrl: publicData.publicUrl,
  };
}

export async function deleteStorageAsset(bucket: StorageBucketId, path: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }
  const cleanPath = path.replace(/^\/+/, '').replace(/\.\./g, '');
  const { error } = await supabase.storage.from(bucket).remove([cleanPath]);
  if (error) {
    throw new Error(error.message);
  }
}

/**
 * Safely resolves URLs stored in DB (https URLs, local migrated assets, or bucket://paths)
 * while blocking unsafe URI schemes like javascript: or data:.
 */
export function resolveMediaUrl(
  rawUrl?: string | null,
  defaultBucket?: StorageBucketId
): string {
  if (!rawUrl) return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.startsWith('data:')) {
    return '';
  }

  if (trimmed.startsWith('storage://')) {
    const withoutScheme = trimmed.slice('storage://'.length);
    const slashIdx = withoutScheme.indexOf('/');
    if (slashIdx > 0 && supabase) {
      const bucket = withoutScheme.slice(0, slashIdx);
      const objectPath = withoutScheme.slice(slashIdx + 1);
      return supabase.storage.from(bucket).getPublicUrl(objectPath).data.publicUrl;
    }
    return '';
  }

  if (trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/')) {
    return trimmed;
  }

  if (defaultBucket && supabase) {
    return supabase.storage.from(defaultBucket).getPublicUrl(trimmed).data.publicUrl;
  }

  return '';
}

/**
 * Validates external, mailto, or local anchor links before rendering in href attributes.
 */
export function sanitizeHref(rawUrl?: string | null): string | undefined {
  if (!rawUrl) return undefined;
  const trimmed = rawUrl.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith('#') || trimmed.startsWith('/')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return trimmed;
    }
  } catch {
    return undefined;
  }

  return undefined;
}
