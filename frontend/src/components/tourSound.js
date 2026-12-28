const MUTE_KEY = 'skillorbit-tour-muted'
let chimeContext = null

function storageGet(key) {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}

export function storageSet(key, value) {
  try {
    sessionStorage.setItem(key, value)
  } catch {
    // Private browsing can block session storage. Mute still works for this view.
  }
}

export const TOUR_MUTE_KEY = MUTE_KEY

export function isTourMuted() {
  return storageGet(MUTE_KEY) === '1'
}

export function stopWelcomeChime() {
  if (!chimeContext) return
  chimeContext.close().catch(() => {})
  chimeContext = null
}

export function playWelcomeChime() {
  const AudioContext = window.AudioContext || window.webkitAudioContext
  if (!AudioContext || isTourMuted()) return
  stopWelcomeChime()
  const context = new AudioContext()
  chimeContext = context
  const now = context.currentTime
  ;[523.25, 659.25, 783.99].forEach((frequency, index) => {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = frequency
    const start = now + index * 0.11
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.045, start + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.46)
  })
  window.setTimeout(() => {
    if (chimeContext === context) stopWelcomeChime()
  }, 950)
}
