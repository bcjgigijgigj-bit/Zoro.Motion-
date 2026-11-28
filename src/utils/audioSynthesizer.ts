/**
 * Web Audio API synthesizer for sound effects and background music
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// UI tap sounds are intentionally disabled; only explicit Audio SFX track previews trigger Web Audio.
export function playSoundEffect(_id: string, _volume: number = 0.8) {
  return;
}

export function previewAudioEffect(id: string, volume: number = 0.8) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(volume, now);
    masterGain.connect(ctx.destination);

    if (id === 'sfx_whoosh') {
      const bufferSize = ctx.sampleRate * 0.35;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(300, now);
      filter.frequency.exponentialRampToValueAtTime(1800, now + 0.15);
      filter.frequency.exponentialRampToValueAtTime(150, now + 0.35);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.6, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      noise.start(now);
      noise.stop(now + 0.35);
    } else if (id === 'sfx_glitch') {
      for (let i = 0; i < 4; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150 + Math.random() * 600, now + i * 0.04);
        gain.gain.setValueAtTime(0.4, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.04 + 0.035);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.04);
      }
    } else if (id === 'sfx_bass_drop') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(35, now + 0.7);
      gain.gain.setValueAtTime(0.8, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.8);
    } else if (id === 'sfx_bell') {
      [880, 1760].forEach((f) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.5);
      });
    }
  } catch {
    // Ignore autoplay restriction before user gesture
  }
}

let bgMusicInterval: number | null = null;
let currentStep = 0;

export function startBackgroundMusicPlayback(trackId: string, volume: number = 0.4) {
  stopBackgroundMusicPlayback();
  try {
    const ctx = getAudioContext();
    currentStep = 0;
    const bpm = trackId === 'audio_phonk' ? 140 : trackId === 'audio_lofi' ? 85 : 120;
    const intervalMs = (60 / bpm) * 1000 * 0.5;
    const scale =
      trackId === 'audio_phonk'
        ? [110, 130.81, 146.83, 164.81, 196.0]
        : [220, 261.63, 293.66, 329.63, 392.0, 440];

    bgMusicInterval = window.setInterval(() => {
      try {
        const now = ctx.currentTime;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(volume * 0.25, now);
        gain.connect(ctx.destination);

        const osc = ctx.createOscillator();
        osc.type = trackId === 'audio_phonk' ? 'sawtooth' : 'sine';
        osc.frequency.setValueAtTime(scale[currentStep % scale.length], now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        osc.start(now);
        osc.stop(now + 0.22);
        currentStep++;
      } catch {
        // Ignore
      }
    }, intervalMs);
  } catch {
    // Ignore
  }
}

export function stopBackgroundMusicPlayback() {
  if (bgMusicInterval) {
    clearInterval(bgMusicInterval);
    bgMusicInterval = null;
  }
}
