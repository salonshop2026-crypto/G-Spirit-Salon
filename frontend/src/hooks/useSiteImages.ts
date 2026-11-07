import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { isSalonCloudinaryUrl } from '@/services/cloudinaryUrl';
import { DEFAULT_SITE_IMAGE_URLS } from '@/config/publicSalon';

/** Prefer URLs saved in Supabase, with verified Cloudinary recovery assets. */
export function useSiteImages(): Record<string, string> {
  const [images, setImages] = useState<Record<string, string>>(() => ({ ...DEFAULT_SITE_IMAGE_URLS }));

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    void supabase.from('site_image_assets').select('asset_key,image_url').then(({ data, error }) => {
      if (!active || error || !data) return;
      const next: Record<string, string> = { ...DEFAULT_SITE_IMAGE_URLS };
      for (const row of data) {
        if (typeof row.asset_key === 'string' && typeof row.image_url === 'string' && isSalonCloudinaryUrl(row.image_url)) {
          next[row.asset_key] = row.image_url;
        }
      }
      setImages(next);
    });
    return () => { active = false; };
  }, []);

  return images;
}
