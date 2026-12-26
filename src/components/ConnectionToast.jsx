import { cn } from "@/lib/utils"
import { useConnectionToast } from "@/lib/useConnectionToast"

export default function ConnectionToast() {
  const { toast, dismiss } = useConnectionToast()
  if (!toast) return null

  const offline = toast === "offline"

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[4.25rem] z-50 flex justify-end px-4">
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-auto flex max-w-md items-center gap-3 rounded-lg px-4 py-2.5 text-sm shadow-lg",
          offline ? "bg-foreground text-background" : "bg-emerald-700 text-white"
        )}
      >
        <p>
          <span className="font-semibold">
            {offline ? "You're offline" : "You're back online"}
          </span>
          {offline && <span className="block text-xs opacity-80">Saved chapters still play.</span>}
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss"
          className="rounded px-1.5 py-0.5 opacity-80 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          ✕
        </button>
      </div>
    </div>
  )
}