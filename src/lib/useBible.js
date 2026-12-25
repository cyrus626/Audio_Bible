import { useEffect, useState } from "react"
import { getBooks, getChapter, getTranslations } from "@/lib/api"

export function useBooks(translation) {
  const [state, setState] = useState({ translation: null, books: [] })

  useEffect(() => {
    let cancelled = false
    getBooks(translation)
      .then((books) => !cancelled && setState({ translation, books }))
      .catch(() => !cancelled && setState({ translation, books: [] }))
    return () => {
      cancelled = true
    }
  }, [translation])

  // ignore results that belong to a previous translation
  return state.translation === translation ? state.books : []
}

export function useChapter({ translation, book, chapter }) {
  const key = `${translation}/${book}/${chapter}`
  const [result, setResult] = useState({ key: null })

  useEffect(() => {
    let cancelled = false
    getChapter(translation, book, chapter)
      .then((data) => !cancelled && setResult({ key, data }))
      .catch((e) => !cancelled && setResult({ key, error: e.message }))
    return () => {
      cancelled = true
    }
  }, [key, translation, book, chapter])

  const loading = result.key !== key
  return {
    loading,
    data: loading ? null : result.data ?? null,
    error: loading ? null : result.error ?? null,
  }
}

export function useTranslations() {
  const [list, setList] = useState([])

  useEffect(() => {
    let cancelled = false
    getTranslations()
      .then((all) => !cancelled && setList(all))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return list
}