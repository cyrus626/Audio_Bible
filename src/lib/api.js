// Free Use Bible API by AO Lab: https://bible.helloao.org
const BASE = "https://bible.helloao.org/api"
const cache = new Map()

async function getJson(path) {
  if (cache.has(path)) return cache.get(path)
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  const data = await res.json()
  cache.set(path, data)
  return data
}

export async function getTranslations() {
  const data = await getJson("/available_translations.json")
  return data.translations || []
}

export async function getBooks(translation) {
  const data = await getJson(`/${translation}/books.json`)
  return data.books || []
}

export function getChapter(translation, book, chapter) {
  return getJson(`/${translation}/${book}/${chapter}.json`)
}

// Audio comes as { readerName: mp3Url }. Empty or missing when there is no recording.
export function getAudioLinks(response) {
  const raw =
    response?.thisChapterAudioLinks ||
    response?.chapter?.thisChapterAudioLinks ||
    {}
  return Object.entries(raw)
    .filter(([, url]) => typeof url === "string" && url)
    .map(([reader, url]) => ({ reader, url }))
}