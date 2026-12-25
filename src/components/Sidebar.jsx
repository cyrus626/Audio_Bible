import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

function ChapterGrid({ book, currentBook, currentChapter, onSelect }) {
  const chapters = Array.from({ length: book.numberOfChapters }, (_, i) => i + 1)
  return (
    <div
      className="grid grid-cols-5 gap-1 px-3 pb-3 pt-1"
      role="group"
      aria-label={`${book.commonName || book.name} chapters`}
    >
      {chapters.map((n) => {
        const active = book.id === currentBook && n === currentChapter
        return (
          <Button
            key={n}
            size="sm"
            variant={active ? "default" : "outline"}
            aria-current={active ? "page" : undefined}
            onClick={() => onSelect(book.id, n)}
          >
            {n}
          </Button>
        )
      })}
    </div>
  )
}

function Group({ title, books, open, onToggle, ...rest }) {
  if (!books.length) return null
  return (
    <section className="mb-4">
      <h2 className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h2>
      <ul>
        {books.map((b) => {
          const isOpen = b.id === open
          const isCurrent = b.id === rest.currentBook
          return (
            <li key={b.id} data-current={isCurrent ? "true" : undefined}>
              <button
                type="button"
                onClick={() => onToggle(b.id)}
                aria-expanded={isOpen}
                className={cn(
                  "flex w-full items-center justify-between rounded-md px-3 py-1.5 text-left text-sm hover:bg-muted",
                  isCurrent && "font-semibold",
                  isOpen && "bg-muted"
                )}
              >
                <span>{b.commonName || b.name}</span>
                <span aria-hidden className="text-xs text-muted-foreground">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && <ChapterGrid book={b} {...rest} />}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function Sidebar({ ot, nt, currentBook, currentChapter, onSelectChapter }) {
  // null = follow the book being read; a string = the book the user opened by hand
  const [manual, setManual] = useState(null)
  const open = manual ?? currentBook
  const rootRef = useRef(null)

  function toggle(bookId) {
    setManual(bookId === open ? "" : bookId)
  }

  // When the book list arrives, bring the current book into view
  useEffect(() => {
    rootRef.current
      ?.querySelector('[data-current="true"]')
      ?.scrollIntoView({ block: "nearest" })
  }, [ot.length, nt.length])

  const shared = {
    open,
    onToggle: toggle,
    currentBook,
    currentChapter,
    onSelect: onSelectChapter,
  }

  return (
    <nav ref={rootRef} aria-label="Books of the Bible" className="p-2">
      <Group title="Old Testament" books={ot} {...shared} />
      <Group title="New Testament" books={nt} {...shared} />
    </nav>
  )
}