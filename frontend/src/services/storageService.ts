import { createId } from '@/services/salonDataService';
import { uploadImageToCloudinary } from '@/services/cloudinaryUploadService';

/**
 * Uploads a showcase image through the authenticated backend Cloudinary endpoint.
 * Returns the permanent public HTTPS URL.
 */
export async function uploadShowcaseImage(file: File): Promise<string> {
  if (!file) throw new Error('No file provided for upload.');

  // Validate size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image file exceeds the 5MB size limit.');
  }

  return uploadImageToCloudinary(file, 'saloniq/admin/styles', `style_${createId()}`);
}
