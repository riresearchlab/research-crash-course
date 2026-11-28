// localStorage can be unavailable (private windows, blocked cookies, full disk),
// so every read and write is wrapped in try/catch. The site keeps working without it.

export function readStorage(key) {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Returns false when the browser did not save the value. */
export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}
