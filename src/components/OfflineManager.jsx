import { Button } from "@/components/ui/button"
import { clearAllAudio, formatBytes } from "@/lib/offlineAudio"
import { useSavedSummary } from "@/lib/useOfflineAudio"

export default function OfflineManager() {
  const { count, bytes, usage, quota } = useSavedSummary()
  if (!count) return null

  function clearAll() {
    if (window.confirm("Remove all audio saved for offline listening?")) clearAllAudio()
  }

  return (
    <div className="mx-3 mb-3 rounded-md border p-3 text-sm">
      <p className="font-medium">Saved audio</p>
      <p className="text-muted-foreground">
        {count} chapter{count === 1 ? "" : "s"} · {formatBytes(bytes)}
      </p>
      {quota > 0 && (
        <p className="text-xs text-muted-foreground">
          Device storage used by this app: {formatBytes(usage)} of {formatBytes(quota)}
        </p>
      )}
      <Button variant="outline" size="sm" className="mt-2" onClick={clearAll}>
        Remove all
      </Button>
    </div>
  )
}