import settings from './salon.json'
import type { DirectorContent } from '@/contexts/HomepageContentContext'

export const brand = settings
export type AppRole = keyof typeof brand.apps
export const appTitle = (role: AppRole) => [brand.name, brand.apps[role].label].join(' ')
export function withSocialDefaults(saved: DirectorContent): DirectorContent {
  const fallback = brand.social
  return {
    ...saved,
    whatsappUrl: saved.whatsappUrl || fallback.whatsappUrl,
    instagramUrl: saved.instagramUrl || fallback.instagramUrl,
    facebookUrl: saved.facebookUrl || fallback.facebookUrl,
    youtubeUrl: saved.youtubeUrl || fallback.youtubeUrl,
  }
}
