import { useEffect, useState } from 'react'

function activate(worker: ServiceWorker): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(failed, 10_000)

    function finish() {
      window.clearTimeout(timeout)
      worker.removeEventListener('statechange', onStateChange)
    }
    function failed() {
      finish()
      reject(new Error('The update did not activate.'))
    }
    function onStateChange() {
      if (worker.state === 'activated') {
        finish()
        resolve()
      } else if (worker.state === 'redundant') {
        failed()
      }
    }

    worker.addEventListener('statechange', onStateChange)
    try {
      if (worker.state === 'installed') worker.postMessage({ type: 'SKIP_WAITING' })
      onStateChange()
    } catch {
      failed()
    }
  })
}

export function useAppUpdate() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null)
  const [reloadAvailable, setReloadAvailable] = useState(false)
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return

    const workers = navigator.serviceWorker
    let controller = workers.controller
    let registration: ServiceWorkerRegistration | undefined
    let installing: ServiceWorker | null = null
    let disposed = false
    let checking = false

    function syncWaiting() {
      setWaiting(registration?.active ? registration.waiting : null)
    }
    function watchInstall() {
      installing?.removeEventListener('statechange', syncWaiting)
      installing = registration?.installing ?? null
      installing?.addEventListener('statechange', syncWaiting)
      syncWaiting()
    }
    function controllerChanged() {
      if (controller && workers.controller && controller !== workers.controller) {
        setReloadAvailable(true)
      }
      controller = workers.controller
      syncWaiting()
    }
    async function checkForUpdate() {
      if (checking || document.hidden) return
      checking = true
      try {
        if (!registration) {
          const existing = await workers.getRegistration()
          const next = existing ?? (navigator.onLine
            ? await workers.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
            : undefined)
          if (disposed || !next) return
          registration = next
          registration.addEventListener('updatefound', watchInstall)
          watchInstall()
        }
        if (navigator.onLine && !disposed) await registration.update()
      } catch {
        // Keep playing with the current version if the update check fails.
      } finally {
        checking = false
      }
    }

    workers.addEventListener('controllerchange', controllerChanged)
    document.addEventListener('visibilitychange', checkForUpdate)
    window.addEventListener('online', checkForUpdate)
    void checkForUpdate()

    return () => {
      disposed = true
      installing?.removeEventListener('statechange', syncWaiting)
      registration?.removeEventListener('updatefound', watchInstall)
      workers.removeEventListener('controllerchange', controllerChanged)
      document.removeEventListener('visibilitychange', checkForUpdate)
      window.removeEventListener('online', checkForUpdate)
    }
  }, [])

  async function apply() {
    if ((!waiting && !reloadAvailable) || applying) return
    setApplying(true)
    setError(false)
    try {
      if (waiting) await activate(waiting)
      window.location.reload()
    } catch {
      setApplying(false)
      setError(true)
    }
  }

  return { available: Boolean(waiting) || reloadAvailable, applying, error, apply }
}
