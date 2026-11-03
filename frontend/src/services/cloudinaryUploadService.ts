import { apiBaseUrl } from '@/config/runtime';
import { resolveCrmSession } from '@/services/crmSession';
import { supabase } from '@/lib/supabase';
import { isSalonCloudinaryUrl } from '@/services/cloudinaryUrl';
import { imageKindForFolder, prepareImage } from '@/services/imageUploadPolicy';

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
  scope: 'staff' | 'customer' | 'private-document' = 'staff',
): Promise<string> {
  if (!file) throw new Error('No file provided for upload.');
  if (!['image/jpeg','image/png','image/webp',...(scope === 'private-document' ? ['application/pdf'] : [])].includes(file.type)) throw new Error('Please select a JPEG, PNG, WebP or PDF document.');
  // Validate authenticated Admin/Manager session
  const auth = scope === 'customer' ? await supabase.auth.getSession().then(({data}) => data.session?.access_token || null) : (await resolveCrmSession())?.token || null;
  if (!auth) throw new Error('A valid signed-in session is required to upload images.');
  const uploadFile = file.type === 'application/pdf' ? file : await prepareImage(file, imageKindForFolder(folder, prefix));
  if (uploadFile.size > 4 * 1024 * 1024) throw new Error('File exceeds the 4 MB upload limit.');

  // 1. If an access token is available, attempt the backend Cloudinary endpoint
    try {
      const body = new FormData();
      body.append('file', uploadFile);
      body.append('folder', folder);
      body.append('prefix', prefix);
      body.append('scope', scope);

      const response = await fetch(`${apiBaseUrl}/cloudinary/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${auth}` },
        body,
      });

      if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
        const payload = (await response.json()) as CloudinaryUploadResponse;
        const secureUrl = payload.data?.secure_url;

        if (
          payload.success &&
          typeof secureUrl === 'string' &&
          isSalonCloudinaryUrl(secureUrl)
        ) {
          return secureUrl;
        }
      }
    } catch (err) { throw err instanceof Error ? err : new Error('Cloudinary image upload failed.'); }

  throw new Error('Image upload failed: backend upload service is unavailable.');
}
