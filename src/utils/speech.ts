export type NarrationSpeed = 'slow' | 'normal' | 'fast';

const SPEED_RATE_MAP: Record<NarrationSpeed, number> = {
  slow: 0.78,
  normal: 0.94,
  fast: 1.12,
};

export function speakText(
  text: string,
  lang = 'en-IN',
  volumePercent = 85,
  onEnd?: () => void,
  speed: NarrationSpeed = 'normal'
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang || 'en-IN';
    utterance.volume = Math.max(0.1, Math.min(1, volumePercent / 100));
    utterance.rate = SPEED_RATE_MAP[speed] ?? 0.94;
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
