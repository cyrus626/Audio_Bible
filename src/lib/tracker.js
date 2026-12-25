import { useEffect, useState } from "react"

// Per-reader tuning. lead = seconds of announcement + pause before verse 1.
// pause = gap between verses, in "characters of speech" (tiny, so text length drives the timing).
// Swap the numbers here if a reader drifts. Unknown readers use DEFAULT_TUNING.
const READER_TUNING = {
  david: { lead: 5.8, pause: 0.02 },
  hays: { lead: 4, pause: 0.04 },
  souer: { lead: 4, pause: 0.04 },
}
const DEFAULT_TUNING = { lead: 5, pause: 0.02 }

function tuningFor(reader) {
  return READER_TUNING[reader] ?? DEFAULT_TUNING
}

function verseLength(parts) {
  return parts.reduce(
    (n, p) => n + (typeof p === "string" ? p.length : p.text ? p.text.length : 0),
    0
  )
}

// Estimated start of each verse as a fraction (0..1) of the SPOKEN part of the audio,
// that is, the audio after the lead-in.
export function buildVerseStarts(data, reader) {
  if (!data) return []
  const { pause } = tuningFor(reader)
  const verses = data.chapter.content.filter((c) => c.type === "verse")
  const weights = verses.map((v) => verseLength(v.content) + pause)
  const total = weights.reduce((a, b) => a + b, 0)

  let used = 0
  return verses.map((v, i) => {
    const at = used / total
    used += weights[i]
    return { number: v.number, at }
  })
}

// Seconds in the audio for a fraction of the spoken part
function toSeconds(fraction, duration, lead) {
  return lead + fraction * Math.max(duration - lead, 0)
}

// Jump the audio to a point (0..1 of the spoken part) and play.
export function seekTo(audio, fraction, reader) {
  if (!audio || !Number.isFinite(audio.duration)) return
  audio.currentTime = toSeconds(fraction, audio.duration, tuningFor(reader).lead)
  audio.play().catch(() => {})
}

// Returns the verse number being read, or null. Only updates state when the verse changes.
export function useVerseTracker({ audio, starts, chapterKey, reader }) {
  const [state, setState] = useState({ key: null, verse: null })

  useEffect(() => {
    if (!audio || !starts.length) return
    const { lead } = tuningFor(reader)

    const update = () => {
      const duration = audio.duration
      if (!duration || !Number.isFinite(duration)) return

      // Before the lead-in ends, no verse is active yet
      let verse = null
      const spoken = duration - lead
      if (spoken > 0 && audio.currentTime >= lead) {
        const progress = (audio.currentTime - lead) / spoken
        for (const s of starts) {
          if (s.at <= progress) verse = s.number
          else break
        }
      }

      setState((prev) =>
        prev.key === chapterKey && prev.verse === verse ? prev : { key: chapterKey, verse }
      )
    }

    audio.addEventListener("timeupdate", update)
    audio.addEventListener("seeked", update)
    return () => {
      audio.removeEventListener("timeupdate", update)
      audio.removeEventListener("seeked", update)
    }
  }, [audio, starts, chapterKey, reader])

  return state.key === chapterKey ? state.verse : null
}