import { useEffect, useRef, useState } from "react"
import { loadState, saveState } from "@/lib/storage"

// Set both: a new <audio> source resets playbackRate to defaultPlaybackRate.
export function applySpeed(audio, speed) {
  if (!audio) return
  audio.defaultPlaybackRate = speed
  audio.playbackRate = speed
}

// Puts the audio back at a saved time, if that time makes sense for this recording.
// Lives outside the hook because React's lint rule forbids changing hook arguments inside it.
function restoreTime(audio, time) {
  const duration = audio.duration
  if (Number.isFinite(duration) && time > 3 && time < duration - 5) {
    audio.currentTime = time
  }
}

// Saves the playback position, and puts the audio back there once when the app opens.
export function useAudioMemory(audio, chapterKey) {
  const [saved] = useState(() => loadState().audio)
  const restoreDone = useRef(false)

  useEffect(() => {
    // Ignore an element that has just been removed (we are mid chapter change)
    if (!audio || !audio.isConnected) return

    let removeListener = () => {}

    if (!restoreDone.current) {
      if (saved?.key !== chapterKey) {
        restoreDone.current = true // the app opened on a different chapter; nothing to restore
      } else {
        const restore = () => {
          restoreDone.current = true
          restoreTime(audio, saved.time)
        }
        if (audio.readyState >= 1) {
          restore()
        } else {
          audio.addEventListener("loadedmetadata", restore, { once: true })
          removeListener = () => audio.removeEventListener("loadedmetadata", restore)
        }
      }
    }

    let last = 0
    const save = (force) => {
      if (!audio.isConnected) return
      const now = Date.now()
      if (!force && now - last < 3000) return
      last = now
      saveState({ audio: { key: chapterKey, time: audio.currentTime } })
    }
    const onTime = () => save(false)
    const onPause = () => save(true)
    const onLeave = () => save(true)

    audio.addEventListener("timeupdate", onTime)
    audio.addEventListener("pause", onPause)
    window.addEventListener("pagehide", onLeave)
    return () => {
      removeListener()
      audio.removeEventListener("timeupdate", onTime)
      audio.removeEventListener("pause", onPause)
      window.removeEventListener("pagehide", onLeave)
    }
  }, [audio, chapterKey, saved])
}