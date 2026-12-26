import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"

const STEPS = [
  {
    title: "Welcome to Audio Bible",
    body: "Read the Bible and listen to it at the same time, with the text following the voice. This short tour takes about a minute.",
  },
  {
    target: "books",
    title: "Pick a book and chapter",
    body: "Choose a book, then a chapter number. You can also type something like “John 3:16” in the Go to box.",
    mobile:
      "Tap Books to open the list. Choose a book, then a chapter number, or type something like “John 3:16” in the Go to box.",
  },
  {
    target: "text",
    title: "Read along",
    body: "The chapter appears here. The verse being read is highlighted, and tapping a verse number plays from that verse. Use Previous and Next at the bottom of the text to move on.",
  },
  {
    target: "player",
    title: "Listen",
    body: "Press play here. The player stays at the bottom while you read. Not every translation has audio. The Berean Standard Bible (BSB) does.",
  },
  {
    target: "options",
    title: "Voice, speed and offline",
    body: "Pick a voice, turn on Auto-play next or Follow text, change the speed, and press Save for offline to keep a chapter for when you have no internet.",
    mobile:
      "Tap Options to pick a voice, turn on Auto-play next or Follow text, change the speed, or save the chapter for offline listening.",
  },
  {
    target: "translation",
    title: "Change the Bible version",
    body: "Search and switch translations here. You stay on the same chapter.",
  },
  {
    target: "settings",
    title: "Make it comfortable",
    body: "Change the text size and switch between light and dark. You can replay this tour any time from Help & About.",
    mobile:
      "Tap Settings to change the text size and switch between light and dark. Help & About, with a replay of this tour, is at the bottom of the book list.",
  },
]

const PAD = 6 // space around the highlighted element
const GAP = 12 // space between the highlight and the card
const MARGIN = 12 // space between the card and the screen edge
const CARD_H = 240 // rough card height, used to decide where it fits

// A target can exist twice (one version per screen size), so take the one that is showing
function findTarget(name) {
  if (!name) return null
  for (const el of document.querySelectorAll(`[data-tour="${name}"]`)) {
    if (el.getClientRects().length > 0) return el
  }
  return null
}

function placeCard(rect, view, cardW) {
  const center = { top: "50%", left: "50%", transform: "translate(-50%, -50%)" }
  if (!rect) return center

  const clamp = (v, min, max) => Math.max(min, Math.min(v, max))
  const bottom = rect.top + rect.height + PAD
  const right = rect.left + rect.width + PAD
  const centeredLeft = clamp(rect.left + rect.width / 2 - cardW / 2, MARGIN, view.w - cardW - MARGIN)
  const sideTop = clamp(rect.top, MARGIN, view.h - CARD_H - MARGIN)

  if (view.h - bottom >= CARD_H + GAP) return { top: bottom + GAP, left: centeredLeft }
  if (rect.top - PAD >= CARD_H + GAP) return { bottom: view.h - rect.top + PAD + GAP, left: centeredLeft }
  if (view.w - right >= cardW + GAP + MARGIN) return { top: sideTop, left: right + GAP }
  if (rect.left - PAD >= cardW + GAP + MARGIN) return { top: sideTop, left: rect.left - PAD - GAP - cardW }
  return center // the target is huge: show the card over it
}

export default function Tour({ onClose }) {
  const [index, setIndex] = useState(0)
  const [rect, setRect] = useState(null)
  const [view, setView] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  const cardRef = useRef(null)
  const nextRef = useRef(null)

  const step = STEPS[index]
  const last = index === STEPS.length - 1
  const mobile = window.matchMedia("(max-width: 767px)").matches
  const cardW = Math.min(340, view.w - MARGIN * 2)

  // Find and measure the highlighted element (on step change and when the window resizes)
  useEffect(() => {
    let frame
    let scrolled = false
    const measure = () => {
      const el = findTarget(step.target)
      if (el && !scrolled) {
        el.scrollIntoView({ block: "nearest", inline: "nearest" })
        scrolled = true
      }
      if (el) {
        const r = el.getBoundingClientRect()
        setRect({ top: r.top, left: r.left, width: r.width, height: r.height })
      } else {
        setRect(null)
      }
      setView({ w: window.innerWidth, h: window.innerHeight })
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    schedule()
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("resize", schedule)
    }
  }, [step])

  // Keyboard: Escape skips, arrows move, Tab stays inside the card
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose()
      else if (e.key === "ArrowRight") (last ? onClose : () => setIndex((i) => i + 1))()
      else if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1))
      else if (e.key === "Tab") {
        const buttons = cardRef.current?.querySelectorAll("button:not(:disabled)")
        if (!buttons?.length) return
        const first = buttons[0]
        const end = buttons[buttons.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          end.focus()
        } else if (!e.shiftKey && document.activeElement === end) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [last, onClose])

  // Put keyboard focus on the Next button for each step
  useEffect(() => {
    nextRef.current?.focus()
  }, [index])

  const text = mobile && step.mobile ? step.mobile : step.body

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {rect ? (
        <div
          className="pointer-events-none fixed rounded-lg ring-2 ring-primary transition-all duration-200"
          style={{
            top: rect.top - PAD,
            left: rect.left - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
            boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.65)",
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-black/65" />
      )}

      <div
        ref={cardRef}
        className="fixed overflow-y-auto rounded-lg border bg-background p-4 text-foreground shadow-xl"
        style={{ width: cardW, maxHeight: view.h - MARGIN * 2, ...placeCard(rect, view, cardW) }}
      >
        <p className="text-xs text-muted-foreground" aria-live="polite">
          Step {index + 1} of {STEPS.length}
        </p>
        <h2 id="tour-title" className="mt-1 font-serif text-lg font-semibold text-primary">
          {step.title}
        </h2>
        <p className="mt-2 text-sm">{text}</p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Skip
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={index === 0}
              onClick={() => setIndex((i) => i - 1)}
            >
              Back
            </Button>
            <Button ref={nextRef} size="sm" onClick={last ? onClose : () => setIndex((i) => i + 1)}>
              {last ? "Done" : index === 0 ? "Start" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}