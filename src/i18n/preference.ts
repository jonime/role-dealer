import { isLanguage, type Language } from './translate'

const storageKey = 'role-dealer.language'

export function loadLanguage() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (isLanguage(saved)) return saved
  } catch {
    // Browser preferences still work when storage is disabled.
  }

  for (const preference of navigator.languages) {
    const base = preference.toLowerCase().split('-')[0]
    if (isLanguage(base)) return base
  }
  return 'en'
}

export function saveLanguage(language: Language) {
  try {
    localStorage.setItem(storageKey, language)
  } catch {
    // The language stays active on this page even if storage is disabled.
  }
}
