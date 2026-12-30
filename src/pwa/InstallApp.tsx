import { useEffect, useState } from 'react'

import type { translator } from '../i18n/translate'

interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>
}

const standaloneQuery = '(display-mode: standalone)'

function isStandalone(displayMode: MediaQueryList) {
  return displayMode.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

export default function InstallApp({ show, t }: { show: boolean; t: ReturnType<typeof translator> }) {
  const [standalone, setStandalone] = useState(() => isStandalone(window.matchMedia(standaloneQuery)))
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)

  useEffect(() => {
    const displayMode = window.matchMedia(standaloneQuery)

    function updateDisplayMode() {
      setStandalone(isStandalone(displayMode))
    }

    function capturePrompt(event: Event) {
      if (isStandalone(displayMode)) return
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
    }

    function clearPrompt() {
      setInstallPrompt(null)
    }

    displayMode.addEventListener('change', updateDisplayMode)
    window.addEventListener('beforeinstallprompt', capturePrompt)
    window.addEventListener('appinstalled', clearPrompt)
    return () => {
      displayMode.removeEventListener('change', updateDisplayMode)
      window.removeEventListener('beforeinstallprompt', capturePrompt)
      window.removeEventListener('appinstalled', clearPrompt)
    }
  }, [])

  if (!show || standalone) return null

  if (installPrompt) {
    return (
      <button type="button" className="secondary install-action" onClick={() => {
        setInstallPrompt(null)
        // The browser allows this event to be used once, during a user gesture.
        void installPrompt.prompt().catch(() => undefined)
      }}>
        {t('install')}
      </button>
    )
  }

  const userAgent = navigator.userAgent
  const iPhoneSafari = /\biPhone\b/.test(userAgent) && /\bVersion\/\S+ Mobile\/\S+ Safari\/\S+$/.test(userAgent)
  if (!iPhoneSafari) return null

  return (
    <aside className="panel install-action" aria-label={t('install')}>
      <p>{t('installSafari')}</p>
    </aside>
  )
}
