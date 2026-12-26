import { Button } from "@/components/ui/button"
import Dropdown from "@/components/Dropdown"

function Section({ title, children }) {
  return (
    <section>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h3>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </section>
  )
}

function ReaderButtons({ links, current, onChange }) {
  return (
    <>
      {links.map((l) => (
        <Button
          key={l.reader}
          size="sm"
          variant={l.reader === current.reader ? "default" : "outline"}
          onClick={() => onChange(l.reader)}
        >
          {l.reader}
        </Button>
      ))}
    </>
  )
}

function PlaybackButtons({ autoNext, onToggleAutoNext, follow, onToggleFollow, speed, onCycleSpeed }) {
  return (
    <>
      <Button
        size="sm"
        variant={autoNext ? "default" : "outline"}
        aria-pressed={autoNext}
        onClick={onToggleAutoNext}
        title="When a chapter ends, open and play the next one"
      >
        Auto-play next: {autoNext ? "On" : "Off"}
      </Button>
      <Button
        size="sm"
        variant={follow ? "default" : "outline"}
        aria-pressed={follow}
        onClick={onToggleFollow}
        title="Keep the verse being read in view (estimated)"
      >
        Follow text: {follow ? "On" : "Off"}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={onCycleSpeed}
        title="Playback speed"
        aria-label={`Playback speed ${speed}x. Press to change`}
      >
        Speed: {speed}x
      </Button>
    </>
  )
}

function OfflineButtons({ offline, isOnline }) {
  return (
    <>
      {offline.status === "idle" && (
        <Button
          size="sm"
          variant="outline"
          onClick={offline.save}
          disabled={!isOnline}
          title="Download this chapter's audio to listen without internet"
        >
          Save for offline
        </Button>
      )}
      {offline.status === "saving" && (
        <>
          <Button size="sm" variant="outline" disabled>
            Saving… {offline.progress > 0 ? `${Math.round(offline.progress * 100)}%` : ""}
          </Button>
          <Button size="sm" variant="ghost" onClick={offline.cancel}>
            Cancel
          </Button>
        </>
      )}
      {offline.status === "saved" && (
        <>
          <Button size="sm" variant="default" disabled>
            Saved offline ✓
          </Button>
          <Button size="sm" variant="ghost" onClick={offline.remove}>
            Remove
          </Button>
        </>
      )}
      {offline.status === "error" && (
        <Button size="sm" variant="outline" onClick={offline.save} disabled={!isOnline}>
          Retry save
        </Button>
      )}
    </>
  )
}

export default function AudioBar({
  title,
  translation,
  links,
  reader,
  onReaderChange,
  loading,
  audioRef,
  autoPlay,
  onPlay,
  onEnded,
  autoNext,
  onToggleAutoNext,
  follow,
  onToggleFollow,
  speed,
  onCycleSpeed,
  offline,
  isOnline,
  playSrc,
}) {
  const current = links.find((l) => l.reader === reader) ?? links[0]

  if (!current) {
    return (
      <div className="border-t bg-background px-4 py-3">
        <p className="text-center text-sm text-muted-foreground">
          {loading
            ? "Loading audio..."
            : `No audio recording for ${title} in ${translation}. Try the Berean Standard Bible (BSB).`}
        </p>
      </div>
    )
  }

  const playback = { autoNext, onToggleAutoNext, follow, onToggleFollow, speed, onCycleSpeed }

  return (
    <div className="space-y-2 border-t bg-background px-4 py-3">
      <div data-tour="options" className="mx-auto flex max-w-4xl flex-col gap-2 md:flex-row md:items-center md:gap-4">
        <div className="flex items-center justify-between gap-2 md:w-40 md:shrink-0">
          <p className="truncate text-sm font-medium">{title}</p>

          {/* Phones: everything lives in one dropdown */}
          <div className="md:hidden" data-tour="options">
            <Dropdown label="Options" ariaLabel="Audio options" up>
              <div className="space-y-4 text-sm">
                {links.length > 1 && (
                  <Section title="Voice">
                    <ReaderButtons links={links} current={current} onChange={onReaderChange} />
                  </Section>
                )}
                <Section title="Playback">
                  <PlaybackButtons {...playback} />
                </Section>
                <Section title="Offline">
                  <OfflineButtons offline={offline} isOnline={isOnline} />
                </Section>
              </div>
            </Dropdown>
          </div>
        </div>

        <audio
          key={current.url}
          ref={audioRef}
          controls
          preload="metadata"
          autoPlay={autoPlay}
          src={playSrc ?? current.url}
          onPlay={onPlay}
          onEnded={onEnded}
          className="w-full md:flex-1"
        />

        {/* Tablets and desktops: readers beside the player */}
        {links.length > 1 && (
          <div className="hidden items-center gap-1 md:flex" role="group" aria-label="Choose a reader">
            <ReaderButtons links={links} current={current} onChange={onReaderChange} />
          </div>
        )}
      </div>

      {/* Tablets and desktops: second row of controls */}
      <div className="mx-auto hidden max-w-4xl flex-wrap items-center gap-2 md:flex">
        <PlaybackButtons {...playback} />
        <OfflineButtons offline={offline} isOnline={isOnline} />
      </div>

      {offline.status === "error" && (
        <p role="alert" className="mx-auto max-w-4xl text-sm text-destructive">
          {offline.error}
        </p>
      )}
      {!isOnline && offline.status !== "saved" && (
        <p className="mx-auto max-w-4xl text-sm text-muted-foreground">
          You're offline and this recording isn't saved. Save chapters while you're connected to
          listen to them later.
        </p>
      )}
    </div>
  )
}