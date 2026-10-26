import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId } from '@/services/salonDataService';
import { demoModeEnabled } from '@/config/runtime';

export interface AdminUploadSessionResult {
  isAuthenticated: boolean;
  accessToken: string | null;
  role: string | null;
  userName: string | null;
  isSupabaseSession: boolean;
}

/**
 * Validates whether the caller has an active, authenticated Admin or Manager session.
 * Reconciles the Supabase Auth client session with the application's Admin authentication context.
 */
export async function getAdminUploadSession(): Promise<AdminUploadSessionResult> {
  // 1. Check Supabase client session first
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (!error && session?.access_token && session.user) {
        let role = (session.user.user_metadata?.role as string) || null;
        if (!role) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', session.user.id)
            .maybeSingle();
          if (profile?.role) {
            role = String(profile.role);
          }
        }

        const normalizedRole = role ? role.toUpperCase() : 'ADMIN';
        if (['ADMIN', 'SUPER_ADMIN', 'MANAGER'].includes(normalizedRole)) {
          return {
            isAuthenticated: true,
            accessToken: session.access_token,
            role: normalizedRole,
            userName: session.user.email || null,
            isSupabaseSession: true,
          };
        }
      }
    } catch (err) {
      console.warn('[storageService] Supabase session check error:', err);
    }
  }

  // 2. Check application Admin authentication context in localStorage
  try {
    const storedToken = localStorage.getItem('authToken');
    const storedUserJson = localStorage.getItem('user');

    if (storedToken && storedUserJson) {
      const storedUser = JSON.parse(storedUserJson);
      const role = String(storedUser.role || '').toUpperCase();

      if (['ADMIN', 'SUPER_ADMIN', 'MANAGER'].includes(role)) {
        // If storedToken is a Supabase JWT, attempt to restore it into the Supabase client
        if (isSupabaseConfigured && supabase) {
          try {
            const payload = JSON.parse(atob(storedToken.split('.')[1]));
            if (payload.iss?.includes('/auth/v1') && typeof payload.sub === 'string') {
              if (payload.exp && payload.exp * 1000 < Date.now()) {
                throw new Error('Your session has expired. Please sign in again to upload images.');
              }
              await supabase.auth.setSession({ access_token: storedToken, refresh_token: '' });
              return {
                isAuthenticated: true,
                accessToken: storedToken,
                role,
                userName: storedUser.userName || null,
                isSupabaseSession: true,
              };
            }
          } catch (e: unknown) {
            if (e instanceof Error && e.message.includes('expired')) {
              throw e;
            }
            // Non-Supabase / demo mock token
          }
        }

        return {
          isAuthenticated: true,
          accessToken: storedToken,
          role,
          userName: storedUser.userName || null,
          isSupabaseSession: false,
        };
      }
    }
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes('expired')) {
      throw err;
    }
  }

  return {
    isAuthenticated: false,
    accessToken: null,
    role: null,
    userName: null,
    isSupabaseSession: false,
  };
}

/**
 * Uploads a style showcase photo or video thumbnail to Supabase Storage in the 'styles-showcase' bucket.
 * Enforces authenticated Admin/Manager session verification.
 * Rejects unauthorized or anonymous callers with a clean error.
 * Returns the permanent public HTTPS URL (or persistent Base64 Data URL in demo/local mode).
 */
export async function uploadShowcaseImage(file: File): Promise<string> {
  if (!file) {
    throw new Error('No file provided for upload.');
  }

  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Please select an image file (JPEG, PNG, or WebP).');
  }

  // Validate size (max 5MB)
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image file exceeds the 5MB size limit.');
  }

  // 1. Enforce authenticated Admin/Manager session validation
  const auth = await getAdminUploadSession();
  if (!auth.isAuthenticated) {
    throw new Error('A valid signed-in session is required to upload images.');
  }

  if (auth.role && !['ADMIN', 'SUPER_ADMIN', 'MANAGER'].includes(auth.role)) {
    throw new Error('Unauthorized: only administrators and managers can upload showcase images.');
  }

  // 2. Direct upload to Supabase Storage bucket 'styles-showcase'
  if (isSupabaseConfigured && supabase && auth.isSupabaseSession) {
    try {
      const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const fileName = `style_${createId()}.${fileExt}`;
      const filePath = `styles/${fileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('styles-showcase')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true,
          contentType: file.type || 'image/jpeg',
        });

      if (!uploadError && uploadData) {
        const { data: publicUrlData } = supabase.storage
          .from('styles-showcase')
          .getPublicUrl(filePath);

        if (publicUrlData?.publicUrl) {
          return publicUrlData.publicUrl;
        }
      } else if (uploadError) {
        console.warn('[storageService] Supabase Storage upload error:', uploadError.message);
        if (!demoModeEnabled) {
          throw new Error(`Storage upload failed: ${uploadError.message}`);
        }
      }
    } catch (err: unknown) {
      if (!demoModeEnabled) {
        throw err instanceof Error ? err : new Error('Failed to upload image to Supabase Storage.');
      }
      console.warn('[storageService] Exception uploading to Supabase storage, using fallback:', err);
    }
  }

  // 3. Demo / Local Fallback for authenticated Admin:
  // Convert image to persistent Base64 Data URL so local styles and video showcases render and save reliably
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
