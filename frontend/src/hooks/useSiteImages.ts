import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { isSalonCloudinaryUrl } from '@/services/cloudinaryUrl';

const DEFAULT_SITE_IMAGES: Record<string, string> = {
  mens_services_showcase: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754292/saloniq/public/showcase/mens-services-showcase.jpg',
  director_ambiance: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754532/saloniq/public/general/gen_1560066984-138d.jpg',
  story_preview: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754535/saloniq/public/general/gen_1560066984-138d.jpg',
};

/** Use verified Cloudinary fallbacks until Supabase rows load; saved URLs take precedence. */
export function useSiteImages(): Record<string, string> {
  const [images, setImages] = useState<Record<string, string>>(DEFAULT_SITE_IMAGES);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    void supabase.from('site_image_assets').select('asset_key,image_url').then(({ data, error }) => {
      if (!active || error || !data) return;
      const next: Record<string, string> = {};
      for (const row of data) {
        if (typeof row.asset_key === 'string' && typeof row.image_url === 'string' && isSalonCloudinaryUrl(row.image_url)) {
          next[row.asset_key] = row.image_url;
        }
      }
      setImages({ ...DEFAULT_SITE_IMAGES, ...next });
    });
    return () => { active = false; };
  }, []);

  return images;
}
