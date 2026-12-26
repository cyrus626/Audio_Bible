import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const TABS = [
  { id: "use", label: "How to use" },
  { id: "install", label: "Install" },
  { id: "about", label: "About" },
]

function Item({ title, children }) {
  return (
    <li>
      <span className="font-semibold">{title}</span>{" "}
      <span className="text-muted-foreground">{children}</span>
    </li>
  )
}

function HowToUse() {
  return (
    <ul className="space-y-3 text-sm">
      <Item title="Find a chapter.">
        Pick a book in the list (tap Books on a phone), then a chapter number. Or type something like
        “John 3:16” in the Go to box.
      </Item>
      <Item title="Listen.">
        Press play at the bottom. The verse being read is highlighted, and the text follows along.
        Tap a verse number to play from that verse.
      </Item>
      <Item title="Choose a voice.">
        The reader buttons (david, hays, souer) switch the narrator. Not every translation has
        audio. The Berean Standard Bible (BSB) does.
      </Item>
      <Item title="Auto-play next, Follow text, Speed.">
        Auto-play opens and plays the next chapter when one ends. Follow keeps the current verse in
        view. Speed goes from 0.75x to 1.5x.
      </Item>
      <Item title="Save for offline.">
        Downloads the chapter you’re on, for the voice you chose, so it plays without internet.
        Saved chapters are listed in the book list, where you can remove them.
      </Item>
      <Item title="Make it yours.">
        Use A− and A+ for text size, Dark or Light for the theme, and the translation menu at the
        top right to change Bible version.
      </Item>
      <Item title="Your place is remembered.">
        When you come back, the app opens where you stopped, on this device.
      </Item>
    </ul>
  )
}

function Install() {
  return (
    <div className="space-y-4 text-sm">
      <p className="text-muted-foreground">
        Installing puts Audio Bible on your home screen or desktop, opens it like a normal app, and
        makes it load faster.
      </p>
      <section>
        <h3 className="font-semibold">Android, Windows, Mac, Chromebook (Chrome or Edge)</h3>
        <p className="text-muted-foreground">
          Press <b>Install Audio Bible</b> at the bottom of the book list, or use the install icon in
          the address bar, or the browser menu and then “Install app”.
        </p>
      </section>
      <section>
        <h3 className="font-semibold">iPhone and iPad (Safari)</h3>
        <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
          <li>Open this page in <b>Safari</b>.</li>
          <li>Tap the <b>Share</b> button.</li>
          <li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li>
        </ol>
        <p className="mt-2 text-muted-foreground">
          Tip: Safari may clear saved audio from websites you haven’t opened for about a week.
          Installed apps are not affected, so install it if you rely on offline audio.
        </p>
      </section>
    </div>
  )
}

function About() {
  return (
    <div className="space-y-4 text-sm">
      <div className="flex items-center gap-3">
        <img src="/icon-192.png" alt="" width="56" height="56" className="rounded-xl" />
        <div>
          <p className="font-serif text-lg font-semibold text-primary">Audio Bible</p>
          <p className="text-muted-foreground">Read and listen, with the text following the voice.</p>
        </div>
      </div>
      <p className="text-muted-foreground">
        Bible text and audio are provided by the Free Use Bible API from AO Lab
        (bible.helloao.org). Each translation has its own licence, listed on that site.
      </p>
      <p className="text-muted-foreground">
        The highlighting that follows the audio is an estimate based on the length of each verse, so
        it can drift by a few seconds in places.
      </p>
      <p className="text-muted-foreground">&copy; {new Date().getFullYear()} Cyrus Momoh. All rights reserved.</p>
    </div>
  )
}

export default function HelpDialog({ open, onClose, onReplay, initialTab = "use" }) {
  const ref = useRef(null)
  const [tab, setTab] = useState(initialTab)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()} // click on the dimmed backdrop
      aria-labelledby="help-title"
      className="m-auto max-h-[85dvh] w-[min(92vw,40rem)] overflow-y-auto rounded-lg border bg-background p-0 text-foreground shadow-xl backdrop:bg-black/50"
    >
      <div className="flex items-center justify-between border-b px-5 py-3">
        <h2 id="help-title" className="font-serif text-xl font-semibold">
          Help &amp; About
        </h2>
        <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close help">
          Close
        </Button>
      </div>

      <div role="tablist" aria-label="Help sections" className="flex gap-1 border-b px-3 pt-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-t-md px-3 py-1.5 text-sm",
              tab === t.id
                ? "border-b-2 border-primary font-semibold text-primary"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="px-5 py-4">
        {tab === "use" && (
          <>
            <Button variant="outline" size="sm" className="mb-4" onClick={onReplay}>
              Replay tutorial
            </Button>
            <HowToUse />
          </>
        )}
        {tab === "install" && <Install />}
        {tab === "about" && <About />}
      </div>
    </dialog>
  )
}