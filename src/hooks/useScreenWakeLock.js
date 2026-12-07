import { useEffect } from 'react'

export function useScreenWakeLock() {
  useEffect(() => {
    const wakeLock = navigator.wakeLock
    if (!wakeLock?.request) return

    let lock
    let pending = false
    let suspended = false
    let disposed = false

    const visible = () =>
      !disposed && !suspended && document.visibilityState === 'visible'

    function release() {
      const current = lock
      lock = undefined
      if (current && !current.released) void current.release().catch(() => {})
    }

    async function acquire() {
      if (!visible() || pending || (lock && !lock.released)) return
      pending = true
      try {
        lock = await wakeLock.request('screen')
        if (!visible()) release()
      } catch {
        // Low battery or browser restrictions must not interrupt practice.
        // Try again when the user returns to the app, not in a polling loop.
      } finally {
        pending = false
      }
    }

    function onVisibilityChange() {
      if (visible()) void acquire()
      else release()
    }

    function onPageHide() {
      suspended = true
      release()
    }

    function onPageShow() {
      suspended = false
      void acquire()
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pagehide', onPageHide)
    window.addEventListener('pageshow', onPageShow)
    void acquire()
    return () => {
      disposed = true
      release()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pagehide', onPageHide)
      window.removeEventListener('pageshow', onPageShow)
    }
  }, [])
}
