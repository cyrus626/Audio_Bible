const CACHE = "bible-audio"
export const CHANGED = "bible-audio-changed"

const supported = () => typeof window !== "undefined" && "caches" in window
const notify = () => window.dispatchEvent(new Event(CHANGED))

// AO Lab's audio host doesn't allow cross-origin downloads (no CORS header), so we download
// through our own site (/audio-proxy/..., set up in vite.config.js and netlify.toml).
// The file is still stored under its original address, so the player finds it offline.
const AUDIO_HOST = "https://audio.bible.helloao.org"
const viaProxy = (url) =>
    url.startsWith(AUDIO_HOST) ? "/audio-proxy" + url.slice(AUDIO_HOST.length) : url

export async function isSaved(url) {
    if (!supported() || !url) return false
    const cache = await caches.open(CACHE)
    return !!(await cache.match(url))
}

// Downloads the mp3 and stores it. onProgress receives 0..1 when the server reports the size.
export async function saveAudio(url, { onProgress, signal } = {}) {
    if (!supported()) throw new Error("Offline storage isn't available in this browser.")

    let response
    try {
        response = await fetch(viaProxy(url), { signal })
    } catch (e) {
        if (e.name === "AbortError") throw e
        throw new Error(
            "Could not download this audio. Check your connection and try again.",
            {cause: e}
        )
    }
    if (!response.ok) throw new Error(`Download failed (${response.status}).`)

    const total = Number(response.headers.get("content-length")) || 0
    const type = response.headers.get("content-type") || "audio/mpeg"
    const reader = response.body.getReader()
    const chunks = []
    let received = 0

    for (; ;) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(value)
        received += value.length
        if (total && onProgress) onProgress(Math.min(received / total, 0.99))
    }

    const blob = new Blob(chunks, { type })

    try {
        await navigator.storage?.persist?.() // ask the browser not to evict our saved audio
    } catch {
        // not supported or declined; saving still works
    }

    const cache = await caches.open(CACHE)
    await cache.put(
        url,
        new Response(blob, {
            status: 200,
            headers: { "Content-Type": type, "Content-Length": String(blob.size) },
        })
    )
    notify()
}

export async function removeAudio(url) {
    if (!supported()) return
    const cache = await caches.open(CACHE)
    await cache.delete(url)
    notify()
}

export async function clearAllAudio() {
    if (!supported()) return
    await caches.delete(CACHE)
    notify()
}

export async function listSaved() {
    const empty = { count: 0, bytes: 0, usage: 0, quota: 0 }
    if (!supported()) return empty

    const cache = await caches.open(CACHE)
    const keys = await cache.keys()
    let bytes = 0
    for (const req of keys) {
        const res = await cache.match(req)
        bytes += Number(res?.headers.get("content-length")) || 0
    }

    let usage = 0
    let quota = 0
    try {
        const est = await navigator.storage?.estimate?.()
        usage = est?.usage ?? 0
        quota = est?.quota ?? 0
    } catch {
        // estimate not available
    }
    return { count: keys.length, bytes, usage, quota }
}

export function formatBytes(n) {
    if (!n) return "0 MB"
    const mb = n / (1024 * 1024)
    return mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb.toFixed(mb < 10 ? 1 : 0)} MB`
}

// Reads a saved recording back out of Cache Storage (null if we don't have it)
export async function getSavedBlob(url) {
  if (!supported()) return null
  const cache = await caches.open(CACHE)
  const res = await cache.match(url)
  return res ? res.blob() : null
}