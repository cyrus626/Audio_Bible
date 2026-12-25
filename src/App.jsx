import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import Sidebar from "@/components/Sidebar"
import AudioBar from "@/components/AudioBar"
import Reader from "@/components/Reader"
import GoTo from "@/components/GoTo"
import TranslationPicker from "@/components/TranslationPicker"
import { getAudioLinks } from "@/lib/api"
import { applySpeed, useAudioMemory } from "@/lib/audioControls"
import { splitTestaments } from "@/lib/books"
import { loadState, saveState } from "@/lib/storage"
import { buildVerseStarts, seekTo, useVerseTracker } from "@/lib/tracker"
import { useBooks, useChapter, useTranslations } from "@/lib/useBible"
import { useHashRoute } from "@/lib/useHashRoute"
import { useSettings } from "@/lib/useSettings"

// Scroll to a verse and flash a ring around it for 2 seconds
function scrollToVerse(container, n) {
  const el = container?.querySelector(`#v-${n}`)
  if (!el) return
  el.scrollIntoView({ behavior: "smooth", block: "center" })
  el.classList.add("ring-2", "ring-primary")
  setTimeout(() => el.classList.remove("ring-2", "ring-primary"), 2000)
}

export default function App() {
  const [route, navigate] = useHashRoute()
  const [menuOpen, setMenuOpen] = useState(false)
  const [reader, setReader] = useState(() => loadState().reader ?? null)
  const [audioEl, setAudioEl] = useState(null)
  const [resumeKey, setResumeKey] = useState(null) // chapter that should start playing by itself
  const mainRef = useRef(null)
  const targetVerse = useRef(null)

  const settings = useSettings()
  const { follow, speed } = settings
  const translations = useTranslations()
  const books = useBooks(route.translation)
  const { ot, nt } = useMemo(() => splitTestaments(books), [books])
  const { data, loading, error } = useChapter(route)

  const chapterKey = `${route.translation}/${route.book}/${route.chapter}`
  const links = data ? getAudioLinks(data) : []
  // The reader whose recording is actually playing (falls back to the first one)
  const activeReader = (links.find((l) => l.reader === reader) ?? links[0])?.reader
  const title = data
    ? `${data.book.commonName || data.book.name} ${data.chapter.number}`
    : `${route.book} ${route.chapter}`

  const starts = useMemo(() => buildVerseStarts(data, activeReader), [data, activeReader])
  const activeVerse = useVerseTracker({
    audio: audioEl,
    starts,
    chapterKey,
    reader: activeReader,
  })

  useAudioMemory(audioEl, chapterKey)

  useEffect(() => {
    applySpeed(audioEl, speed)
  }, [audioEl, speed])

  // Start every new chapter at the top of the text
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [route.translation, route.book, route.chapter])

  // If the new translation doesn't have this book or chapter, move to the nearest valid place
  useEffect(() => {
    if (!books.length) return
    const book = books.find((b) => b.id === route.book)
    if (!book) {
      navigate({ ...route, book: books[0].id, chapter: 1 })
    } else if (route.chapter > book.numberOfChapters) {
      navigate({ ...route, chapter: 1 })
    }
  }, [books, route, navigate])

  // After a chapter loads, jump to the verse the user asked for (if any)
  useEffect(() => {
    if (!data || targetVerse.current == null) return
    const n = targetVerse.current
    targetVerse.current = null
    scrollToVerse(mainRef.current, n)
  }, [data])

  // Keep the verse being read in view (only moves when it drifts out of the middle band)
  useEffect(() => {
    if (!follow || activeVerse == null) return
    const container = mainRef.current
    const el = container?.querySelector(`#v-${activeVerse}`)
    if (!container || !el) return
    const c = container.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const margin = c.height * 0.15
    if (r.top < c.top + margin || r.bottom > c.bottom - margin) {
      el.scrollIntoView({ behavior: "smooth", block: "center" })
    }
  }, [activeVerse, follow])

  function selectChapter(bookId, chapter) {
    navigate({ ...route, book: bookId, chapter })
    setMenuOpen(false)
  }

  function goTo({ book, chapter, verse }) {
    setMenuOpen(false)
    if (book === route.book && chapter === route.chapter) {
      if (verse) scrollToVerse(mainRef.current, verse)
      else mainRef.current?.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    targetVerse.current = verse ?? null
    navigate({ ...route, book, chapter })
  }

  // The API gives links like /api/BSB/JHN/2.json
  function parseLink(link) {
    const m = link?.match(/\/([^/]+)\/(\d+)\.json$/)
    return m ? { book: m[1], chapter: Number(m[2]) } : null
  }

  function goToLink(link) {
    const target = parseLink(link)
    if (target) navigate({ ...route, ...target })
  }

  // Audio finished: if "Auto-play next" is on, open the next chapter and let it start itself
  function handleEnded() {
    if (!settings.autoNext) return
    const target = parseLink(data?.nextChapterApiLink)
    if (!target) return
    setResumeKey(`${route.translation}/${target.book}/${target.chapter}`)
    navigate({ ...route, ...target })
  }

  function seekToVerse(n) {
    const s = starts.find((x) => x.number === n)
    if (s) seekTo(audioEl, s.at, activeReader)
  }

  function changeReader(name) {
    setReader(name)
    saveState({ reader: name })
  }

  function changeTranslation(id) {
    navigate({ ...route, translation: id })
  }

  const sidebar = (
    <>
      <GoTo books={books} onGo={goTo} />
      <Sidebar
        key={route.book}
        ot={ot}
        nt={nt}
        currentBook={route.book}
        currentChapter={route.chapter}
        onSelectChapter={selectChapter}
      />
    </>
  )

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b-4 border-double border-primary/50 px-4">
        <Button
          variant="outline"
          size="sm"
          className="md:hidden"
          onClick={() => setMenuOpen(true)}
          aria-label="Open book list"
        >
          Books
        </Button>
        <h1 className="hidden font-serif text-xl font-semibold text-primary sm:block">
          Audio Bible
        </h1>
        <span className="ml-auto hidden text-sm text-muted-foreground lg:inline">{title}</span>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <Button
            variant="outline"
            size="sm"
            onClick={settings.smaller}
            disabled={!settings.canSmaller}
            aria-label="Smaller text"
          >
            A−
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={settings.larger}
            disabled={!settings.canLarger}
            aria-label="Larger text"
          >
            A+
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={settings.toggleTheme}
            aria-label={settings.theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {settings.theme === "dark" ? "Light" : "Dark"}
          </Button>
        </div>

        <TranslationPicker
          translations={translations}
          value={route.translation}
          onChange={changeTranslation}
        />
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-64 shrink-0 overflow-y-auto border-r md:block">{sidebar}</aside>

        <main ref={mainRef} className="flex-1 overflow-y-auto">
          <article
            className="mx-auto max-w-prose px-6 py-8"
            style={{ fontSize: `${settings.fontSize}px` }}
          >
            <Reader
              data={data}
              loading={loading}
              error={error}
              title={title}
              onGo={goToLink}
              activeVerse={activeVerse}
              onSeek={audioEl && starts.length ? seekToVerse : undefined}
            />
          </article>
        </main>
      </div>

      <footer className="shrink-0">
        <AudioBar
          title={title}
          translation={route.translation}
          links={links}
          reader={reader}
          onReaderChange={changeReader}
          loading={loading}
          audioRef={setAudioEl}
          autoPlay={resumeKey === chapterKey}
          onPlay={() => setResumeKey(null)}
          onEnded={handleEnded}
          autoNext={settings.autoNext}
          onToggleAutoNext={settings.toggleAutoNext}
          follow={settings.follow}
          onToggleFollow={settings.toggleFollow}
          speed={settings.speed}
          onCycleSpeed={settings.cycleSpeed}
        />
      </footer>

      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 overflow-y-auto bg-background shadow-xl">
            <div className="flex items-center justify-between border-b p-3">
              <span className="font-semibold">Books</span>
              <Button variant="ghost" size="sm" onClick={() => setMenuOpen(false)}>
                Close
              </Button>
            </div>
            {sidebar}
          </div>
        </div>
      )}
    </div>
  )
}