import { apiBaseUrl } from '@/config/runtime';
import { supabase } from '@/lib/supabase';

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
  if (!file.type.startsWith('image/')) throw new Error('Please select an image file.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Image file exceeds the 10MB size limit.');

  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) throw new Error('A valid signed-in session is required to upload images.');

  const body = new FormData();
  body.append('file', file);
  body.append('folder', folder);
  body.append('prefix', prefix);

  const response = await fetch(`${apiBaseUrl}/cloudinary/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${session.access_token}` },
    body,
  });
  const payload = await response.json() as CloudinaryUploadResponse;
  const secureUrl = payload.data?.secure_url;

  if (!response.ok || !payload.success || typeof secureUrl !== 'string'
      || !secureUrl.startsWith('https://res.cloudinary.com/')) {
    throw new Error(payload.error || 'Cloudinary image upload failed.');
  }
  return secureUrl;
}
