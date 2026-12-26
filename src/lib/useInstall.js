import { useEffect, useState } from "react"

const ua = navigator.userAgent
const IOS =
  /iphone|ipad|ipod/i.test(ua) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)

// Chrome/Edge/Android tell us when the app can be installed. index.html saves that event early
// (before React starts), and we fire it when the user presses our own "Install" button.
export function useInstall() {
  const [promptEvent, setPromptEvent] = useState(() => window.__installPrompt ?? null)
  const [installed, setInstalled] = useState(
    () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true
  )

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault()
      window.__installPrompt = e
      setPromptEvent(e)
    }
    const onInstalled = () => {
      window.__installPrompt = null
      setInstalled(true)
      setPromptEvent(null)
    }
    window.addEventListener("beforeinstallprompt", onPrompt)
    window.addEventListener("appinstalled", onInstalled)
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt)
      window.removeEventListener("appinstalled", onInstalled)
    }
  }, [])

  async function install() {
    if (!promptEvent) return
    promptEvent.prompt()
    await promptEvent.userChoice
    window.__installPrompt = null
    setPromptEvent(null)
  }

  return { canInstall: !!promptEvent && !installed, install, installed, isIos: IOS }
}