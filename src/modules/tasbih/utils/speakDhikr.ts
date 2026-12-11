/**
 * Speak a dhikr phrase with the Web Speech API, as the legacy page did on
 * phrase selection (`speech.lang = 'ar-Ar'` + `speechSynthesis.speak`).
 *
 * Two deliberate corrections: the legacy `'ar-Ar'` is not a valid BCP 47 tag
 * (there is no region `Ar`), so `'ar-EG'` is used; and any queued utterance
 * is cancelled first, so rapid taps speak the latest phrase instead of
 * queueing stale ones. No-ops silently where speech synthesis is absent.
 */
export function speakDhikr(text: string): void {
  if (typeof window === 'undefined') return;
  const synth = window.speechSynthesis;
  if (!synth) return;
  try {
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ar-EG';
    synth.speak(utterance);
  } catch {
    // Speech must never break the counter.
  }
}
