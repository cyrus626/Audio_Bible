import { useMemo, useState } from "react"
import { buildSuggestions } from "@/lib/reference"
import { cn } from "@/lib/utils"

export default function GoTo({ books, onGo }) {
  const [query, setQuery] = useState("")
  const [active, setActive] = useState(0)

  const suggestions = useMemo(() => buildSuggestions(query, books), [query, books])

  function pick(s) {
    if (!s?.valid) return
    onGo({ book: s.book.id, chapter: s.chapter, verse: s.verse })
    setQuery("")
    setActive(0)
  }

  function onKeyDown(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, suggestions.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === "Enter") {
      pick(suggestions[active])
    } else if (e.key === "Escape") {
      setQuery("")
      setActive(0)
    }
  }

  return (
    <div className="sticky top-0 z-10 bg-background p-2 pb-1">
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
        }}
        onKeyDown={onKeyDown}
        placeholder="Go to... (e.g. John 3:16)"
        aria-label="Go to a book, chapter or verse"
        className="w-full rounded-md border bg-background px-3 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />

      {query.trim() && (
        <ul className="mt-1" aria-label="Suggestions">
          {suggestions.map((s, i) => (
            <li key={s.key}>
              <button
                type="button"
                disabled={!s.valid}
                onClick={() => pick(s)}
                className={cn(
                  "flex w-full items-center justify-between rounded-md px-3 py-1.5 text-left text-sm",
                  s.valid ? "hover:bg-muted" : "cursor-not-allowed text-muted-foreground",
                  i === active && s.valid && "bg-muted"
                )}
              >
                <span>{s.label}</span>
                {s.hint && <span className="text-xs text-muted-foreground">{s.hint}</span>}
              </button>
            </li>
          ))}
          {suggestions.length === 0 && (
            <li className="px-3 py-1.5 text-sm text-muted-foreground">No matching book.</li>
          )}
        </ul>
      )}
    </div>
  )
}