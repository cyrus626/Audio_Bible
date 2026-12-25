const KEY = "audio-bible:v1"

export function loadState() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {}
  } catch {
    return {}
  }
}

// Merges new values into what is already saved.
export function saveState(patch) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...loadState(), ...patch }))
  } catch {
    // storage can be blocked (private mode, full disk); the app still works without it
  }
}