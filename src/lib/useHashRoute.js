import { useCallback, useEffect, useState } from "react"
import { loadState, saveState } from "@/lib/storage"

export const DEFAULT_ROUTE = { translation: "BSB", book: "JHN", chapter: 1 }

function parse(hash) {
  const m = hash.match(/^#\/([^/]+)\/([^/]+)\/(\d+)$/)
  if (!m) return null
  return { translation: m[1], book: m[2], chapter: Number(m[3]) }
}

function isRoute(r) {
  return (
    r &&
    typeof r.translation === "string" &&
    typeof r.book === "string" &&
    Number.isInteger(r.chapter) &&
    r.chapter > 0
  )
}

function toHash(r) {
  return `#/${r.translation}/${r.book}/${r.chapter}`
}

// URL first, then the saved place, then the default
function resolveRoute() {
  const fromUrl = parse(window.location.hash)
  if (fromUrl) return fromUrl
  const saved = loadState().route
  return isRoute(saved) ? saved : DEFAULT_ROUTE
}

export function useHashRoute() {
  const [route, setRoute] = useState(resolveRoute)

  useEffect(() => {
    const onChange = () => setRoute(resolveRoute())
    window.addEventListener("hashchange", onChange)
    return () => window.removeEventListener("hashchange", onChange)
  }, [])

  // Remember the place, and make the address bar match it
  // (replaceState fixes the URL without adding a Back-button entry).
  useEffect(() => {
    saveState({ route })
    if (window.location.hash !== toHash(route)) {
      window.history.replaceState(null, "", toHash(route))
    }
  }, [route])

  const navigate = useCallback((next) => {
    window.location.hash = toHash(next).slice(1)
  }, [])

  return [route, navigate]
}