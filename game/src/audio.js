// All sound is synthesized with WebAudio — no audio files, no network.
// A tiny step sequencer plays a banjo-ish autumn loop; one-shot effects
// cover gobbles, jumps, knife clangs, the chase heartbeat and jingles.

export function createAudio() {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = null;
  let heartbeatTimer = null;
  let step = 0;
  let gobbleCount = 0;
  let musicTempoMs = 170;

  // Small random detune (±semitone-ish) so repeated effects never
  // sound like the same sample played twice.
  function detune() {
    return 1 + (Math.random() * 2 - 1) * 0.06;
  }

  // A cheerful, slightly frantic folk loop in C major pentatonic.
  const MELODY = [
    523, 0, 659, 784, 659, 523, 587, 0,
    659, 0, 784, 880, 784, 659, 587, 523,
    440, 0, 523, 659, 523, 440, 392, 0,
    523, 587, 659, 0, 587, 523, 440, 0,
  ];
  const BASS = [131, 0, 0, 0, 98, 0, 0, 0, 131, 0, 0, 0, 98, 0, 0, 0];

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.16;
      musicGain.connect(master);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    // Softer attack + a short release tail: the old hard 12 ms attack
    // clicked on cheap speakers whenever two effects overlapped.
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
    g.gain.setValueAtTime(vol, t0 + Math.max(0.02, dur - 0.04));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.03);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.08);
  }

  function noiseBurst(dur, vol, filterFreq) {
    if (!ctx || muted) return;
    const t0 = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t0);
  }

  function scheduleMusic() {
    if (!ctx || muted) return;
    const melodyNote = MELODY[step % MELODY.length];
    const bassNote = BASS[step % BASS.length];
    if (melodyNote) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = melodyNote;
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);
      osc.connect(g);
      g.connect(musicGain);
      osc.start();
      osc.stop(ctx.currentTime + 0.26);
    }
    if (bassNote) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = bassNote;
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
      osc.connect(g);
      g.connect(musicGain);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    }
    step++;
  }

  return {
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume();
    },
    startMusic() {
      if (!ensure() || musicTimer) return;
      musicTimer = setInterval(scheduleMusic, musicTempoMs);
    },
    stopMusic() {
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
    },
    // The chase gets a faster loop; the title stays at the base tempo.
    setMusicTempo(ms) {
      musicTempoMs = Math.max(110, Math.min(240, ms));
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = setInterval(scheduleMusic, musicTempoMs);
      }
    },
    musicTempo: () => musicTempoMs,
    setMuted(m) {
      muted = m;
      if (master) master.gain.value = m ? 0 : 0.5;
    },
    isMuted: () => muted,
    gobble() {
      // Three fast descending "gob-gob-gob" wobbles. Each gobble picks
      // a slightly different base pitch and one of two rhythms, so a
      // turkey that gobbles twice in a row does not sound looped.
      gobbleCount++;
      const base = (gobbleCount % 2 === 0 ? 440 : 400) * detune();
      const gap = gobbleCount % 2 === 0 ? 0.09 : 0.11;
      tone(base, 0.09, 'sawtooth', 0.25, 0, base * 0.71);
      tone(base * 0.9, 0.09, 'sawtooth', 0.25, gap, base * 0.64);
      tone(base * 0.81, 0.12, 'sawtooth', 0.28, gap * 2, base * 0.55);
    },
    jump() {
      // Jump pitch climbs a little with each quick repeat, like a
      // turkey getting more frantic — resets once the player lands
      // and waits, via gobbleCount sharing the same counter rhythm.
      tone(300 * detune(), 0.14, 'square', 0.12, 0, 620 * detune());
    },
    dash() {
      noiseBurst(0.16, 0.22, 2400);
    },
    clang() {
      tone(1180 * detune(), 0.22, 'square', 0.16, 0, 900 * detune());
      tone(1560 * detune(), 0.16, 'square', 0.1, 0.02, 1100 * detune());
      noiseBurst(0.08, 0.18, 3200);
    },
    hide() {
      // Soft hay rustle when the turkey slips into a hideout.
      noiseBurst(0.22, 0.16, 900);
      tone(180 * detune(), 0.12, 'sine', 0.1, 0.05, 120);
    },
    stumble() {
      // Comical slide-whistle-down for the farmer tripping.
      tone(700, 0.35, 'sine', 0.2, 0, 180);
      noiseBurst(0.12, 0.12, 500);
    },
    sizzle() {
      // Short oven warning hiss before a flame burst.
      noiseBurst(0.3, 0.1, 5200);
    },
    thud() {
      tone(140, 0.18, 'sine', 0.4, 0, 60);
      noiseBurst(0.1, 0.2, 300);
    },
    pickup() {
      tone(880, 0.09, 'sine', 0.22, 0, 1320);
      tone(1320, 0.12, 'sine', 0.2, 0.07, 1760);
    },
    feather() {
      tone(660, 0.1, 'sine', 0.22);
      tone(880, 0.1, 'sine', 0.22, 0.08);
      tone(1108, 0.16, 'sine', 0.22, 0.16);
    },
    spotted() {
      tone(220, 0.3, 'sawtooth', 0.3, 0, 440);
      tone(440, 0.3, 'sawtooth', 0.25, 0.12, 660);
    },
    stageClear() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.28, i * 0.11));
    },
    fanfare() {
      const notes = [523, 659, 784, 1047, 784, 1047, 1319];
      notes.forEach((n, i) => tone(n, 0.28, 'triangle', 0.3, i * 0.13));
    },
    caught() {
      const notes = [392, 370, 349, 311];
      notes.forEach((n, i) => tone(n, 0.4, 'sawtooth', 0.2, i * 0.18));
    },
    startHeartbeat() {
      if (!ensure() || heartbeatTimer) return;
      heartbeatTimer = setInterval(() => {
        if (muted) return;
        tone(70, 0.1, 'sine', 0.5);
        tone(65, 0.12, 'sine', 0.45, 0.16);
      }, 620);
    },
    stopHeartbeat() {
      if (heartbeatTimer) {
        clearInterval(heartbeatTimer);
        heartbeatTimer = null;
      }
    },
  };
}
