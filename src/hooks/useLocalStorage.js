import { useEffect, useState } from 'react'

/** useState that persists to localStorage under `key`. */
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw != null ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* storage full or unavailable: keep in memory */
    }
  }, [key, value])
  return [value, setValue]
}
