import { useCallback, useEffect, useState } from "react"
import { useOnline } from "@/lib/useOnline"

const ONLINE_TOAST_MS = 20000

// toast: null | "offline" | "online"
export function useConnectionToast() {
  const online = useOnline()
  const [previous, setPrevious] = useState(online)
  const [toast, setToast] = useState(online ? null : "offline")

  // React the moment the connection changes (done during render, which React supports for this)
  if (online !== previous) {
    setPrevious(online)
    setToast(online ? "online" : "offline")
  }

  // "Back online" goes away by itself; "offline" stays until the connection returns
  useEffect(() => {
    if (toast !== "online") return
    const timer = setTimeout(() => setToast(null), ONLINE_TOAST_MS)
    return () => clearTimeout(timer)
  }, [toast])

  const dismiss = useCallback(() => setToast(null), [])
  return { toast, dismiss }
}