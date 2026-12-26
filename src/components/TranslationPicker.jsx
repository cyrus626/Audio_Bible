import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const MAX_RESULTS = 60

function priority(t) {
  if (t.id === "BSB") return 0
  if (/king james/i.test(t.englishName || t.name || "")) return 1
  return 2
}

function label(t) {
  return t.englishName || t.name || t.id
}

export default function TranslationPicker({ translations, value, onChange }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [allLangs, setAllLangs] = useState(false)
  const rootRef = useRef(null)

  const current = translations.find((t) => t.id === value)

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return translations
      .filter((t) => allLangs || /^en/i.test(t.language || ""))
      .filter((t) => {
        if (!q) return true
        return [t.id, t.shortName, t.name, t.englishName, t.language]
          .filter(Boolean)
          .some((s) => s.toLowerCase().includes(q))
      })
      .sort(
        (a, b) =>
          priority(a) - priority(b) || label(a).localeCompare(label(b))
      )
  }, [translations, query, allLangs])

  function pick(id) {
    onChange(id)
    setOpen(false)
    setQuery("")
  }

  return (
    <div ref={rootRef} className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={current ? label(current) : value}
      >
        {current?.shortName || value}
        <span aria-hidden className="ml-1 text-xs">▾</span>
      </Button>

      {open && (
        <div className="fixed inset-x-3 top-16 z-50 rounded-md border bg-background p-2 shadow-lg md:absolute md:inset-x-auto md:right-0 md:top-full md:mt-1 md:w-80">
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search translations..."
            aria-label="Search translations"
            className="mb-2 w-full rounded-md border bg-background px-3 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />

          <ul role="listbox" aria-label="Translations" className="max-h-72 overflow-y-auto">
            {results.slice(0, MAX_RESULTS).map((t) => (
              <li key={t.id} role="option" aria-selected={t.id === value}>
                <button
                  type="button"
                  onClick={() => pick(t.id)}
                  className={cn(
                    "w-full rounded-md px-3 py-1.5 text-left text-sm hover:bg-muted",
                    t.id === value && "bg-muted font-semibold"
                  )}
                >
                  <span className="block">{label(t)}</span>
                  <span className="block text-xs text-muted-foreground">
                    {t.shortName || t.id} · {t.language}
                  </span>
                </button>
              </li>
            ))}
            {results.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted-foreground">No translation found.</li>
            )}
            {results.length > MAX_RESULTS && (
              <li className="px-3 py-2 text-xs text-muted-foreground">
                Showing {MAX_RESULTS} of {results.length}. Keep typing to narrow the list.
              </li>
            )}
          </ul>

          <div className="mt-2 flex items-center justify-between border-t pt-2 text-xs text-muted-foreground">
            <span>Audio is available for some translations only (e.g. BSB).</span>
            <button
              type="button"
              className="ml-2 shrink-0 underline"
              onClick={() => setAllLangs((v) => !v)}
            >
              {allLangs ? "English only" : "Other languages"}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}