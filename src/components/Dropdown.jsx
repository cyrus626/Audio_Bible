import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function Dropdown({ label, ariaLabel, up = false, children }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => e.key === "Escape" && setOpen(false)
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        {label}
        <span aria-hidden className="ml-1 text-xs">{up ? "▴" : "▾"}</span>
      </Button>

      {open && (
        <div
          className={cn(
            "absolute right-0 z-50 w-72 max-w-[calc(100vw-1.5rem)] rounded-md border bg-background p-3 shadow-lg",
            up ? "bottom-full mb-2" : "top-full mt-1"
          )}
        >
          {children}
        </div>
      )}
    </div>
  )
}