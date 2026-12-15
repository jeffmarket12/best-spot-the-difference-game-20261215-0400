/**
 * Twin Lantern Cove - Web Audio Sound Effects Generator
 */
let audioCtx = null;
let muted = false;

function initAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

export function setMuted(m) {
  muted = m;
}

export function getMuted() {
  return muted;
}

export function playTone(freq, type, duration, vol = 0.1) {
  if (muted) return;
  initAudio();
  if (!audioCtx) return;

  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Audio restriction fallback
  }
}

export function soundCorrect() {
  playTone(587.33, 'triangle', 0.15, 0.15); // D5
  setTimeout(() => playTone(880, 'sine', 0.25, 0.15), 100); // A5
}

export function soundWrong() {
  playTone(180, 'sawtooth', 0.25, 0.2);
}

export function soundClick() {
  playTone(400, 'sine', 0.05, 0.05);
}

export function soundWin() {
  const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
  notes.forEach((n, idx) => {
    setTimeout(() => playTone(n, 'triangle', 0.3, 0.15), idx * 120);
  });
}
