const NUMBER_WORDS = { first: "1", second: "2", third: "3", i: "1", ii: "2", iii: "3" }

const norm = (s) => s.toLowerCase().replace(/[.\s]/g, "")

function isSubsequence(q, text) {
  let i = 0
  for (const c of text) if (c === q[i]) i++
  return i === q.length
}

// "1 John 3:16" -> { name: "1john", chapter: 3, verse: 16 }
export function parseQuery(input) {
  const s = input
    .trim()
    .toLowerCase()
    .replace(/\./g, " ")
    .replace(/\s+/g, " ")
    .replace(/^(first|second|third|iii|ii|i)\s+(?=[a-z])/, (_, w) => NUMBER_WORDS[w] + " ")

  const m = s.match(/^(.+?)\s*(?:(\d+)(?:\s*[:\s]\s*(\d+))?)?$/)
  if (!m) return { name: "", chapter: null, verse: null }
  return {
    name: norm(m[1]),
    chapter: m[2] ? Number(m[2]) : null,
    verse: m[3] ? Number(m[3]) : null,
  }
}

// Exact name first, then names starting with the text, then loose abbreviations ("jn", "mk")
function findBooks(name, books) {
  const scored = []
  books.forEach((book, index) => {
    const keys = [book.commonName, book.name, book.id].filter(Boolean).map(norm)
    let score = null
    if (keys.some((k) => k === name)) score = 0
    else if (keys.some((k) => k.startsWith(name))) score = 1
    else if (name.length >= 2 && keys.some((k) => isSubsequence(name, k))) score = 2
    if (score !== null) scored.push({ book, score, index })
  })
  scored.sort((a, b) => a.score - b.score || a.index - b.index)
  return scored.map((s) => s.book)
}

export function buildSuggestions(input, books) {
  if (!input.trim() || !books.length) return []
  const { name, chapter, verse } = parseQuery(input)
  if (!name) return []

  return findBooks(name, books)
    .slice(0, 6)
    .map((book) => {
      const title = book.commonName || book.name
      const max = book.numberOfChapters

      if (chapter === null) {
        return { key: book.id, book, chapter: 1, verse: null, label: title, hint: `${max} chapters`, valid: true }
      }
      if (chapter >= 1 && chapter <= max) {
        return {
          key: book.id,
          book,
          chapter,
          verse,
          label: `${title} ${chapter}${verse ? ":" + verse : ""}`,
          hint: "",
          valid: true,
        }
      }
      return {
        key: book.id,
        book,
        chapter,
        verse,
        label: `${title} has ${max} chapter${max === 1 ? "" : "s"}`,
        hint: "",
        valid: false,
      }
    })
}