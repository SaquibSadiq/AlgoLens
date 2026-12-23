// Web Audio API helper for algorithm sonification
let audioCtx: AudioContext | null = null;

export function playAlgorithmTone(
  value: number,
  minValue: number = 5,
  maxValue: number = 100,
  durationSeconds: number = 0.04
) {
  if (typeof window === "undefined") return;

  try {
    if (!audioCtx) {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtxClass) return;
      audioCtx = new AudioCtxClass();
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    // Map value linearly between 180 Hz and 950 Hz
    const normalized = Math.max(0, Math.min(1, (value - minValue) / (maxValue - minValue || 1)));
    const frequency = 180 + normalized * 770;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + durationSeconds);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + durationSeconds);
  } catch {
    // Audio context was blocked or not permitted; silent fallback
  }
}
