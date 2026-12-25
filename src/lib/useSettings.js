import { useEffect, useState } from "react"
import { loadState, saveState } from "@/lib/storage"

export const FONT_SIZES = [14, 16, 18, 20, 24, 28] // px
const DEFAULT_INDEX = 2
export const SPEEDS = [0.75, 1, 1.25, 1.5]

function initialTheme() {
  const saved = loadState().theme
  if (saved === "dark" || saved === "light") return saved
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

function initialSizeIndex() {
  const saved = loadState().fontIndex
  return Number.isInteger(saved) && saved >= 0 && saved < FONT_SIZES.length
    ? saved
    : DEFAULT_INDEX
}

export function useSettings() {
  const [theme, setTheme] = useState(initialTheme)
  const [sizeIndex, setSizeIndex] = useState(initialSizeIndex)
  const [autoNext, setAutoNext] = useState(() => loadState().autoNext ?? false)
  const [follow, setFollow] = useState(() => loadState().follow ?? true)
  const [speed, setSpeed] = useState(() => {
    const saved = loadState().speed
    return SPEEDS.includes(saved) ? saved : 1
  })

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark")
  }, [theme])

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark"
    setTheme(next)
    saveState({ theme: next })
  }

  function changeSize(delta) {
    const next = Math.min(FONT_SIZES.length - 1, Math.max(0, sizeIndex + delta))
    setSizeIndex(next)
    saveState({ fontIndex: next })
  }

  function toggleAutoNext() {
    const next = !autoNext
    setAutoNext(next)
    saveState({ autoNext: next })
  }

  function toggleFollow() {
    const next = !follow
    setFollow(next)
    saveState({ follow: next })
  }

  function cycleSpeed() {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]
    setSpeed(next)
    saveState({ speed: next })
  }

  return {
    theme,
    toggleTheme,
    fontSize: FONT_SIZES[sizeIndex],
    canSmaller: sizeIndex > 0,
    canLarger: sizeIndex < FONT_SIZES.length - 1,
    smaller: () => changeSize(-1),
    larger: () => changeSize(1),
    autoNext,
    toggleAutoNext,
    follow,
    toggleFollow,
    speed,
    cycleSpeed,
  }
}