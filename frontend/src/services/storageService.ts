import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId } from '@/services/salonDataService';

/**
 * Uploads an image file to Supabase Storage in the 'styles-showcase' bucket.
 * Returns the permanent public HTTPS URL.
 * Falls back gracefully to base64 Data URL if Supabase storage is unavailable.
 */
export async function uploadShowcaseImage(file: File): Promise<string> {
  if (!file) throw new Error('No file provided for upload.');

  // Validate size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image file exceeds the 5MB size limit.');
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const fileExt = file.name.split('.').pop() || 'jpg';
      const fileName = `${createId()}.${fileExt}`;
      const filePath = `styles/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('styles-showcase')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
          contentType: file.type || 'image/jpeg'
        });

      if (!uploadError) {
        const { data } = supabase.storage
          .from('styles-showcase')
          .getPublicUrl(filePath);

        if (data?.publicUrl) {
          return data.publicUrl;
        }
      } else {
        console.warn('[storageService] Supabase upload error:', uploadError.message);
      }
    } catch (err) {
      console.warn('[storageService] Exception uploading to Supabase storage:', err);
    }
  }

  // Fallback to Base64 Data URL if Supabase storage is not configured/offline
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        resolve(e.target.result as string);
      } else {
        reject(new Error('Failed to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('File reading error.'));
    reader.readAsDataURL(file);
  });
}
