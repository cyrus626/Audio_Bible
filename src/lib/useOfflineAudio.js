import { useCallback, useEffect, useRef, useState } from "react"
import { CHANGED, getSavedBlob, isSaved, listSaved, removeAudio, saveAudio } from "@/lib/offlineAudio"

const IDLE = { status: "idle", progress: 0, error: "" }

// State of ONE chapter recording: idle | saving | saved | error
export function useOfflineAudio(url) {
  const [state, setState] = useState({ url: null, ...IDLE })
  const abortRef = useRef(null)

  // When the recording changes, check whether we already have it
  useEffect(() => {
    if (!url) return
    let cancelled = false
    isSaved(url).then((saved) => {
      if (!cancelled) setState({ url, ...IDLE, status: saved ? "saved" : "idle" })
    })
    return () => {
      cancelled = true
      abortRef.current?.abort() // stop a half-finished download if the user moves on
    }
  }, [url])

  const save = useCallback(async () => {
    if (!url) return
    const controller = new AbortController()
    abortRef.current = controller
    setState({ url, ...IDLE, status: "saving" })
    try {
      await saveAudio(url, {
        signal: controller.signal,
        onProgress: (progress) => {
          if (!controller.signal.aborted) setState({ url, ...IDLE, status: "saving", progress })
        },
      })
      if (!controller.signal.aborted) setState({ url, ...IDLE, status: "saved", progress: 1 })
    } catch (e) {
      if (controller.signal.aborted) return
      setState({ url, ...IDLE, status: "error", error: e.message })
    }
  }, [url])

  const cancel = useCallback(() => {
    abortRef.current?.abort()
    setState({ url, ...IDLE })
  }, [url])

  const remove = useCallback(async () => {
    if (!url) return
    await removeAudio(url)
    setState({ url, ...IDLE })
  }, [url])

  const current = state.url === url ? state : { url, ...IDLE }
  return { ...current, save, cancel, remove }
}

// Totals for the "Saved audio" box in the sidebar
export function useSavedSummary() {
  const [summary, setSummary] = useState({ count: 0, bytes: 0, usage: 0, quota: 0 })

  useEffect(() => {
    let cancelled = false
    const load = () => listSaved().then((s) => !cancelled && setSummary(s))
    load()
    window.addEventListener(CHANGED, load)
    return () => {
      cancelled = true
      window.removeEventListener(CHANGED, load)
    }
  }, [])

  return summary
}

// Gives the player a local address for a saved recording, when `wanted` is true.
export function useLocalAudio(url, wanted) {
  const [local, setLocal] = useState({ url: null, src: null })

  useEffect(() => {
    if (!url || !wanted) return
    let cancelled = false
    let objectUrl = null
    getSavedBlob(url).then((blob) => {
      if (cancelled || !blob) return
      objectUrl = URL.createObjectURL(blob)
      setLocal({ url, src: objectUrl })
    })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
      setLocal({ url: null, src: null })
    }
  }, [url, wanted])

  return wanted && local.url === url ? local.src : null
}