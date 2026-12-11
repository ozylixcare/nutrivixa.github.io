import { createContext, useContext } from 'react'
import { contentService } from '@/services'
import { useAsync } from '@/hooks/useAsync'
import { env } from '@/config/env'

/** Shape-only defaults used until settings load (real values come from the API). */
const defaults = { whatsappNumber: '', whatsappGreeting: '', supportEmail: '', supportPhone: '', address: '', businessHours: '', mapEmbedUrl: '', social: {}, announcement: '', chatQuickQuestions: [] }

const SettingsContext = createContext({ settings: defaults, reload: () => {} })

/** Public site settings (WhatsApp number, contact info, announcement...). */
export function SettingsProvider({ children }) {
  const { data, reload } = useAsync(() => contentService.settings(), [])
  const settings = { ...defaults, ...(data || {}) }
  // The env variable is the fallback when no number is saved in admin.
  if (!settings.whatsappNumber && env.whatsappNumber) settings.whatsappNumber = env.whatsappNumber
  return <SettingsContext.Provider value={{ settings, reload }}>{children}</SettingsContext.Provider>
}

export const useSettings = () => useContext(SettingsContext)
