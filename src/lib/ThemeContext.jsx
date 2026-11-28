import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { DARK, LIGHT } from '../theme.js'
import { supabase } from './supabase.js'
import { getProfile, updateUserSettings } from '../utils/db.js'

const ThemeCtx = createContext(null)
const FONT_SIZES = { sm: 90, md: 100, lg: 115, xl: 130 }
const DEFAULT_FONT = 'md'
const DEFAULT_THEME = 'light'

function applyBodyTheme(isDark, fontSizeId) {
  const theme = isDark ? DARK : LIGHT
  document.body.style.background = theme.bg
  document.body.style.color = theme.t
  document.body.style.transition = 'background 0.3s, color 0.3s'
  document.body.style.zoom = String((FONT_SIZES[fontSizeId] || FONT_SIZES[DEFAULT_FONT]) / 100)
}

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false)
  const [fontSize, setFontSizeState] = useState(DEFAULT_FONT)
  const [userId, setUserId] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true

    const loadFromProfile = async (uid) => {
      const profile = await getProfile(uid)
      if (!alive) return
      const nextTheme = ['light', 'dark'].includes(profile?.theme_mode) ? profile.theme_mode : DEFAULT_THEME
      const nextFont = Object.prototype.hasOwnProperty.call(FONT_SIZES, profile?.font_size) ? profile.font_size : DEFAULT_FONT
      setIsDark(nextTheme !== 'light')
      setFontSizeState(nextFont)
      setReady(true)
    }

    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!alive) return
      if (session?.user?.id) {
        setUserId(session.user.id)
        await loadFromProfile(session.user.id)
      } else {
        setUserId(null)
        setIsDark(false)
        setFontSizeState(DEFAULT_FONT)
        setReady(true)
      }
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!alive) return
      if (session?.user?.id) {
        const uid = session.user.id
        setUserId(uid)
        // Supabase recommends not awaiting database calls inside auth callbacks.
        setTimeout(() => {
          if (alive) void loadFromProfile(uid).catch(() => setReady(true))
        }, 0)
      } else {
        setUserId(null)
        setIsDark(false)
        setFontSizeState(DEFAULT_FONT)
        setReady(true)
      }
    })

    void init().catch(e => { console.error('Theme init', e); if (alive) setReady(true) })
    return () => {
      alive = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    applyBodyTheme(isDark, fontSize)
  }, [isDark, fontSize, ready])

  const persist = async (patch) => {
    if (!userId) return
    await updateUserSettings(userId, patch)
  }

  const toggle = async () => {
    const oldTheme = isDark
    const next = !oldTheme
    setIsDark(next)
    try {
      await persist({ theme_mode: next ? 'dark' : 'light' })
      return true
    } catch (e) {
      console.error('Theme persistence failed', e)
      setIsDark(oldTheme)
      return false
    }
  }

  const setFontSize = async (nextFontSize) => {
    if (!Object.prototype.hasOwnProperty.call(FONT_SIZES, nextFontSize)) return false
    const oldSize = fontSize
    setFontSizeState(nextFontSize)
    try {
      await persist({ font_size: nextFontSize })
      return true
    } catch (e) {
      console.error('Font size persistence failed', e)
      setFontSizeState(oldSize)
      return false
    }
  }

  const C = useMemo(() => (isDark ? DARK : LIGHT), [isDark])

  const gls = (extra = {}) => ({
    background: isDark ? 'rgba(13,18,36,0.72)' : 'rgba(255,255,255,0.88)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: `1px solid ${C.bdL}`,
    borderRadius: 16,
    ...extra,
  })

  return <ThemeCtx.Provider value={{ C, gls, isDark, toggle, fontSize, setFontSize }}>{children}</ThemeCtx.Provider>
}

export const useTheme = () => useContext(ThemeCtx)
