import { Button } from "@/components/ui/button"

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

  return (
    <div className="space-y-2 border-t bg-background px-4 py-3">
      <div className="mx-auto flex max-w-4xl flex-col gap-2 md:flex-row md:items-center md:gap-4">
        <p className="text-sm font-medium md:w-40 md:shrink-0">{title}</p>
        <audio
          key={current.url}
          ref={audioRef}
          controls
          preload="metadata"
          autoPlay={autoPlay}
          src={current.url}
          onPlay={onPlay}
          onEnded={onEnded}
          className="w-full md:flex-1"
        />
        {links.length > 1 && (
          <div className="flex items-center gap-1" role="group" aria-label="Choose a reader">
            {links.map((l) => (
              <Button
                key={l.reader}
                size="sm"
                variant={l.reader === current.reader ? "default" : "outline"}
                onClick={() => onReaderChange(l.reader)}
              >
                {l.reader}
              </Button>
            ))}
          </div>
        )}
      </div>

      <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2">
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
      </div>
    </div>
  )
}