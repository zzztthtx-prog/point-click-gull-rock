// Sound without sound files: every noise in Gull Rock is synthesised with the
// Web Audio API — a music-box melody, the rain on the glass, footsteps, the
// chime of a picked-up thing and the roar of the lit lamp. Nothing is loaded
// from anywhere; the engine starts on the first user gesture and stays silent
// until then, as browsers require.
const MUSIC_BOX_NOTES = [
  // A slow music-box lullaby in A minor, bars of four, looped.
  [440.0, 0.0], [523.25, 0.5], [659.25, 1.0], [523.25, 1.5],
  [587.33, 2.0], [659.25, 2.5], [587.33, 3.0], [523.25, 3.5],
  [440.0, 4.0], [523.25, 4.5], [659.25, 5.0], [880.0, 5.5],
  [659.25, 6.0], [587.33, 6.5], [523.25, 7.0], [440.0, 7.5],
  [392.0, 8.0], [440.0, 8.5], [523.25, 9.0], [587.33, 9.5],
  [659.25, 10.0], [587.33, 10.5], [523.25, 11.0], [440.0, 11.5],
  [392.0, 12.0], [329.63, 12.5], [392.0, 13.0], [440.0, 13.5],
  [523.25, 14.0], [440.0, 14.5], [392.0, 15.0], [329.63, 15.5],
];
const LOOP_SECONDS = 16;

export function createAudio() {
  let context = null;
  let master = null;
  let rainGain = null;
  let musicTimer = null;
  let muted = false;
  let stepAlternate = false;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') void context.resume();
      return true;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = muted ? 0 : 0.9;
      master.connect(context.destination);
      startRain();
      startMusicBox();
      return true;
    } catch {
      return false;
    }
  }

  function noiseBuffer() {
    const length = context.sampleRate * 2;
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  function startRain() {
    const source = context.createBufferSource();
    source.buffer = noiseBuffer();
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    rainGain = context.createGain();
    rainGain.gain.value = 0.05;
    source.connect(filter);
    filter.connect(rainGain);
    rainGain.connect(master);
    source.start();
  }

  function pluck(frequency, when, duration, volume) {
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    const overtone = context.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.value = frequency * 3.01;
    const gain = context.createGain();
    const overtoneGain = context.createGain();
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(volume, when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    overtoneGain.gain.setValueAtTime(0, when);
    overtoneGain.gain.linearRampToValueAtTime(volume * 0.25, when + 0.01);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, when + duration * 0.6);
    oscillator.connect(gain);
    overtone.connect(overtoneGain);
    gain.connect(master);
    overtoneGain.connect(master);
    oscillator.start(when);
    overtone.start(when);
    oscillator.stop(when + duration + 0.1);
    overtone.stop(when + duration + 0.1);
  }

  function startMusicBox() {
    let nextBar = context.currentTime + 0.1;
    function scheduleBar() {
      if (!context) return;
      const start = Math.max(nextBar, context.currentTime + 0.05);
      for (const [frequency, offset] of MUSIC_BOX_NOTES) {
        pluck(frequency, start + offset * 0.5, 1.8, 0.055);
      }
      nextBar = start + LOOP_SECONDS * 0.5;
    }
    scheduleBar();
    musicTimer = window.setInterval(scheduleBar, LOOP_SECONDS * 500 - 200);
  }

  function tone(frequency, duration, type, volume, when = 0) {
    if (!context) return;
    const start = context.currentTime + when;
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  return {
    ensure,
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.9;
      return muted;
    },
    click() {
      tone(660, 0.08, 'triangle', 0.12);
    },
    pickup() {
      tone(523.25, 0.14, 'sine', 0.16);
      tone(783.99, 0.22, 'sine', 0.14, 0.08);
    },
    talk() {
      tone(392, 0.1, 'triangle', 0.08);
      tone(440, 0.12, 'triangle', 0.07, 0.07);
    },
    step() {
      stepAlternate = !stepAlternate;
      tone(stepAlternate ? 180 : 150, 0.06, 'sine', 0.07);
    },
    pour() {
      if (!context) return;
      const source = context.createBufferSource();
      source.buffer = noiseBuffer();
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 900;
      const gain = context.createGain();
      const now = context.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.15);
      gain.gain.setValueAtTime(0.12, now + 0.8);
      gain.gain.linearRampToValueAtTime(0, now + 1.1);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start(now);
      source.stop(now + 1.2);
    },
    success() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((frequency, index) => tone(frequency, 0.5, 'sine', 0.16, index * 0.12));
      if (rainGain) rainGain.gain.linearRampToValueAtTime(0.02, context.currentTime + 2);
    },
    deny() {
      tone(220, 0.16, 'triangle', 0.1);
      tone(196, 0.2, 'triangle', 0.1, 0.1);
    },
  };
}
