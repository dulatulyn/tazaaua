import { createContext, useContext, useState, useCallback, useMemo } from 'react'
import { strings, toLatin } from './i18n'

const LangContext = createContext()

export function LangProvider({ children }) {
  const [isLatin, setIsLatin] = useState(false)
  const toggle = useCallback(() => setIsLatin((v) => !v), [])
  const value = useMemo(() => ({ isLatin, toggle }), [isLatin, toggle])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  return useContext(LangContext)
}

export function useT() {
  const { isLatin } = useLang()
  return useCallback(
    (text) => (isLatin ? toLatin(text) : text),
    [isLatin]
  )
}

export function useStrings() {
  const t = useT()

  function deep(obj) {
    if (typeof obj === 'string') return t(obj)
    const result = {}
    for (const key in obj) {
      result[key] = deep(obj[key])
    }
    return result
  }

  return deep(strings)
}
