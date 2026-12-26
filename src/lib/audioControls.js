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

    let removeListener = () => { }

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

// Lives outside the hook because React's lint rule forbids changing hook arguments inside it.
function resumeAt(audio, time, play) {
  audio.currentTime = time
  if (play) audio.play().catch(() => { })
}

// If the same recording gets a new source (online file <-> saved copy),
// carry on from the same spot instead of restarting.
export function useKeepPosition(audio, src) {
  const last = useRef({ time: 0, playing: false })
  const prev = useRef({ audio: null, src: null })

  // Follow the playhead. readyState 0 means the player has just been reset by a source change.
  useEffect(() => {
    if (!audio) return
    const onTime = () => {
      if (audio.readyState > 0) last.current.time = audio.currentTime
    }
    const onPlay = () => {
      last.current.playing = true
    }
    const onPause = () => {
      if (audio.readyState > 0) last.current.playing = false
    }
    audio.addEventListener("timeupdate", onTime)
    audio.addEventListener("play", onPlay)
    audio.addEventListener("pause", onPause)
    return () => {
      audio.removeEventListener("timeupdate", onTime)
      audio.removeEventListener("play", onPlay)
      audio.removeEventListener("pause", onPause)
    }
  }, [audio])

  // When the source changes on the same player, restore the position once it has loaded
  useEffect(() => {
    if (!audio) return
    const before = prev.current
    prev.current = { audio, src }
    if (before.audio !== audio || before.src === src) return // new player, or nothing changed

    const { time, playing } = last.current
    if (time < 1) return
    const restore = () => resumeAt(audio, time, playing)
    audio.addEventListener("loadedmetadata", restore, { once: true })
    return () => audio.removeEventListener("loadedmetadata", restore)
  }, [audio, src])
}