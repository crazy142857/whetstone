// The player's name for certificates, on this device only. Guarded like
// history.js.
const KEY = "whetstone:name";

export function loadName() {
  try {
    return window.localStorage.getItem(KEY) || "";
  } catch {
    return "";
  }
}

export function saveName(name) {
  try {
    window.localStorage.setItem(KEY, name.slice(0, 80));
  } catch {
    // Not saved; the certificate still shows it this time.
  }
}
