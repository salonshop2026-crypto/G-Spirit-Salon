import { apiBaseUrl, demoModeEnabled } from '@/config/runtime';
import { getAdminUploadSession } from '@/services/storageService';

interface CloudinaryUploadPayload {
  secure_url?: unknown;
}

interface CloudinaryUploadResponse {
  success: boolean;
  data: CloudinaryUploadPayload | null;
  error?: string | null;
}

export async function uploadImageToCloudinary(
  file: File,
  folder: string,
  prefix: string,
): Promise<string> {
  if (!file) throw new Error('No file provided for upload.');
  if (!['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error('Please select a JPEG, PNG or WebP image.');
  if (file.size > 4 * 1024 * 1024) throw new Error('Image file exceeds the 4MB size limit.');

  // Validate authenticated Admin/Manager session
  const auth = await getAdminUploadSession();
  if (!auth.isAuthenticated) {
    throw new Error('A valid signed-in session is required to upload images.');
  }

  // 1. If an access token is available, attempt the backend Cloudinary endpoint
  if (auth.accessToken) {
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('folder', folder);
      body.append('prefix', prefix);

      const response = await fetch(`${apiBaseUrl}/cloudinary/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${auth.accessToken}` },
        body,
      });

      if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
        const payload = (await response.json()) as CloudinaryUploadResponse;
        const secureUrl = payload.data?.secure_url;

        if (
          payload.success &&
          typeof secureUrl === 'string' &&
          secureUrl.startsWith('https://res.cloudinary.com/')
        ) {
          return secureUrl;
        }
      }
    } catch (err) {
      if (!demoModeEnabled) {
        throw err instanceof Error ? err : new Error('Cloudinary image upload failed.');
      }
      console.warn('[cloudinaryUploadService] Backend upload unavailable, falling back in demo mode:', err);
    }
  }

  // 2. Fallback for authenticated Admin in demo/offline mode
  if (demoModeEnabled && auth.isAuthenticated) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          resolve(e.target.result as string);
        } else {
          reject(new Error('Failed to process image file.'));
        }
      };
      reader.onerror = () => reject(new Error('File reading error.'));
      reader.readAsDataURL(file);
    });
  }

  throw new Error('Image upload failed: backend upload service is unavailable.');
}
