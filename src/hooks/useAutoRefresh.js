import { useEffect, useRef } from 'react'
import { useUiPreferences } from '../context/UiPreferencesContext'

export function useAutoRefresh(callback, enabled = true) {
  const { preferences } = useUiPreferences()
  const callbackRef = useRef(callback)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  useEffect(() => {
    const seconds = preferences.autoRefreshSeconds
    if (!enabled || !seconds || seconds <= 0) return undefined

    const id = window.setInterval(() => {
      callbackRef.current?.()
    }, seconds * 1000)

    return () => window.clearInterval(id)
  }, [enabled, preferences.autoRefreshSeconds])
}
