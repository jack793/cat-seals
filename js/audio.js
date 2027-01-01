/*************************************************************************
 * AUDIO ENGINE — Musiche tattiche + SFX + Soffio Morga + Risata Trumper
 * 100% Web Audio API (zero dipendenze, latenza zero, funziona offline PWA)
 *************************************************************************/
const AUDIO_MUTE_KEY = 'cat_seals_muted_v1';
const MUSIC_MUTE_KEY = 'cat_seals_music_muted_v1';

const AudioEngine = (() => {
  let ctx = null;
  let muted = false;
  let musicMuted = false;
  let currentTrack = null;
  let musicTimer = null;
  let stepIdx = 0;

  try {
    muted = localStorage.getItem(AUDIO_MUTE_KEY) === '1';
    musicMuted = localStorage.getItem(MUSIC_MUTE_KEY) === '1';
  } catch {}

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, dur, { type = 'triangle', gain = 0.08, delay = 0, slideTo = null } = {}) {
    const c = ensureCtx();
    if (!c || !freq) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noiseBurst(dur, { gain = 0.09, delay = 0, filterFreq = 2200 } = {}) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const src = c.createBufferSource();
    src.buffer = buf;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(1.8, now);

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  // "E4 . G#2" -> frequenze in Hz ('.' = pausa)
  function notes(score) {
    const semitones = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
    return score.trim().split(/\s+/).map(n => {
      if (n === '.') return 0;
      const shift = n[1] === '#' ? 1 : n[1] === 'b' ? -1 : 0;
      const octave = Number(n[n.length - 1]);
      return 440 * Math.pow(2, (semitones[n[0]] + shift) / 12 + octave - 4);
    });
  }

  function meow(gain) {
    tone(620, 0.2, { type: 'triangle', gain, slideTo: 1000 });
    tone(1000, 0.4, { type: 'triangle', gain, delay: 0.17, slideTo: 480 });
  }

  // Pattern musicali (frequenze in Hz, 0 = pausa)
  const TRACKS = {
    // Titoli di coda: swing felino in Do, basso che cammina e miagolio a fine frase
    credits: {
      tempoMs: 210,
      swing: 0.3,
      meows: [62, 126],
      bass: notes(`
        C2 . E2 . G2 . A2 .   A2 . C3 . E3 . C#3 .   D3 . F2 . A2 . Ab2 .   G2 . B2 . D3 . B2 .
        C2 . E2 . G2 . A2 .   A2 . C3 . E3 . C#3 .   D3 . A2 . G2 . B2 .    C3 . G2 . C2 . . .
        F2 . A2 . C3 . A2 .   F2 . Ab2 . C3 . Ab2 .  E2 . G2 . C3 . G2 .    A2 . C#3 . E3 . C#3 .
        D2 . F#2 . A2 . C3 .  G2 . B2 . D3 . F3 .    C3 . A2 . D3 . G2 .    C3 . G2 . C2 . . .
      `),
      lead: notes(`
        E5 . G5 A5 . G5 E5 .   C5 . E5 . A4 . . .    D5 . F5 A5 . F5 D5 .   G5 F#5 G5 . B4 . . .
        E5 . G5 A5 . C6 A5 .   G5 . E5 . C5 . . .    D5 E5 F5 . D5 . B4 .   C5 . . . . . . .
        A5 . . F5 A5 . C6 .    Ab5 . . F5 Ab5 . C6 . G5 . . E5 G5 . C6 .    A5 G5 E5 . C#5 . . .
        D5 . F#5 . A5 . C6 .   B5 . G5 . F5 . D5 .   E5 G5 A5 . F5 . D5 .   C5 . E5 . C6 . . .
      `),
      bassGain: 0.075,
      leadGain: 0.038,
      bassType: 'triangle',
      leadType: 'triangle'
    },
    // Home / Base Segreta CAT-SEALs: Spy-Noir sotterraneo, basso caldo + ping radar
    menu: {
      tempoMs: 310,
      bass: [82.4, 0, 82.4, 0, 98.0, 0, 92.5, 0, 82.4, 0, 73.4, 0, 65.4, 0, 73.4, 0],
      lead: [0, 329.6, 0, 392.0, 0, 0, 369.9, 329.6, 0, 293.7, 0, 329.6, 0, 246.9, 0, 0],
      bassGain: 0.09,
      leadGain: 0.052,
      bassType: 'triangle',
      leadType: 'sine'
    },
    mission: {
      tempoMs: 175,
      bass: [130.8, 130.8, 155.6, 130.8, 174.6, 174.6, 196, 155.6, 130.8, 130.8, 155.6, 196, 233.1, 196, 174.6, 155.6],
      lead: [523.3, 0, 622.3, 587.3, 523.3, 0, 466.2, 523.3, 622.3, 0, 698.5, 622.3, 587.3, 523.3, 466.2, 0],
      bassGain: 0.021,
      leadGain: 0.013
    },
    // Capitolo 1 — Gate Aeroporto: Stealth / Infiltrazione furtiva
    ch1: {
      tempoMs: 215,
      bass: [110, 0, 123.5, 130.8, 0, 146.8, 130.8, 0, 110, 0, 103.8, 110, 0, 130.8, 123.5, 0],
      lead: [0, 329.6, 349.2, 0, 392, 0, 349.2, 329.6, 0, 293.7, 329.6, 0, 440, 415.3, 392, 0],
      bassGain: 0.020,
      leadGain: 0.014,
      bassType: 'triangle',
      leadType: 'sine'
    },
    // Capitolo 2 — Quota 10.000m: Volo ad alta quota / Turbolenza aerea
    ch2: {
      tempoMs: 165,
      bass: [146.8, 0, 146.8, 220, 174.6, 0, 174.6, 220, 196, 0, 196, 246.9, 164.8, 0, 196, 220],
      lead: [587.3, 659.3, 739.9, 880, 739.9, 659.3, 587.3, 0, 659.3, 784, 880, 987.8, 880, 784, 659.3, 0],
      bassGain: 0.020,
      leadGain: 0.013,
      bassType: 'triangle',
      leadType: 'triangle'
    },
    // Capitolo 3 — Palestra USA: Groove sportivo carico da arena volley
    ch3: {
      tempoMs: 155,
      bass: [130.8, 130.8, 0, 196, 174.6, 0, 155.6, 174.6, 130.8, 130.8, 0, 233.1, 196, 174.6, 155.6, 196],
      lead: [523.3, 0, 523.3, 622.3, 698.5, 0, 622.3, 523.3, 784, 0, 698.5, 622.3, 587.3, 622.3, 523.3, 0],
      bassGain: 0.022,
      leadGain: 0.014,
      bassType: 'sawtooth',
      leadType: 'square'
    },
    // Capitolo 4 — Pizzeria Americana: Tarantella-Spy ad alta tensione!
    ch4: {
      tempoMs: 145,
      bass: [110, 164.8, 220, 164.8, 146.8, 220, 174.6, 146.8, 164.8, 207.7, 246.9, 207.7, 110, 164.8, 220, 0],
      lead: [440, 523.3, 659.3, 523.3, 587.3, 659.3, 698.5, 587.3, 659.3, 622.3, 659.3, 493.9, 440, 523.3, 440, 0],
      bassGain: 0.021,
      leadGain: 0.014,
      bassType: 'sawtooth',
      leadType: 'triangle'
    },
    signal: {
      tempoMs: 205,
      bass: [82.4, 0, 123.5, 0, 98, 0, 110, 0, 82.4, 0, 123.5, 0, 146.8, 0, 110, 0],
      lead: [329.6, 0, 392, 0, 440, 392, 0, 329.6, 293.7, 0, 349.2, 0, 440, 392, 329.6, 0],
      bassGain: 0.045,
      leadGain: 0.025,
      bassType: 'triangle',
      leadType: 'sine'
    },
    boss: {
      tempoMs: 150,
      bass: [92.5, 92.5, 110, 92.5, 123.5, 92.5, 138.6, 123.5, 92.5, 92.5, 110, 123.5, 146.8, 138.6, 123.5, 110],
      lead: [370, 0, 440, 415.3, 370, 493.9, 440, 0, 554.4, 0, 493.9, 440, 415.3, 370, 329.6, 0],
      bassGain: 0.04,
      leadGain: 0.026
    },
    // Musica Missione Compiuta: calma, allegra ed epica (Do Magg -> Sol -> Lam -> Fa)
    victory: {
      tempoMs: 280,
      bass: [130.8, 0, 196, 0, 196, 0, 246.9, 0, 220, 0, 164.8, 0, 174.6, 0, 196, 0],
      lead: [523.3, 659.3, 784, 1046.5, 784, 659.3, 587.3, 784, 880, 784, 659.3, 523.3, 698.5, 659.3, 587.3, 523.3],
      bassGain: 0.028,
      leadGain: 0.024,
      bassType: 'triangle',
      leadType: 'sine'
    }
  };

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function startMusicLoop() {
    stopMusic();
    if (muted || musicMuted || !currentTrack || !TRACKS[currentTrack]) return;
    const tr = TRACKS[currentTrack];
    musicTimer = setInterval(() => {
      if (muted || musicMuted || (typeof state !== 'undefined' && state.paused)) return;
      const b = tr.bass[stepIdx % tr.bass.length];
      const l = tr.lead[stepIdx % tr.lead.length];
      if (b) tone(b, tr.tempoMs / 1000 * 0.88, { type: tr.bassType || 'sawtooth', gain: tr.bassGain });
      // Swing: le note in levare arrivano un filo in ritardo
      const delay = tr.swing && stepIdx % 2 ? tr.tempoMs / 1000 * tr.swing : 0;
      if (l) tone(l, tr.tempoMs / 1000 * 0.82, { type: tr.leadType || 'square', gain: tr.leadGain, delay });
      if (tr.meows?.includes(stepIdx % tr.lead.length)) meow(tr.leadGain);
      stepIdx++;
    }, tr.tempoMs);
  }

  function playMusic(trackName) {
    // null = silenzio (nessun brano da riavviare al prossimo tocco)
    if (!trackName) stopMusic();
    if (currentTrack === trackName && musicTimer) return;
    currentTrack = trackName;
    stepIdx = 0;
    if (!muted && !musicMuted && ctx && ctx.state === 'running') {
      startMusicLoop();
    }
  }

  function unlockFromGesture() {
    if (muted) return;
    const c = ensureCtx();
    if (c && !musicMuted && currentTrack && !musicTimer) {
      startMusicLoop();
    }
  }

  function playSfx(kind) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;

    if (kind === 'click') {
      tone(620, 0.05, { type: 'triangle', gain: 0.06, slideTo: 820 });
    } else if (kind === 'access') {
      // Apertura cassaforte blindata pesante: click pistoncini -> tonfo chiavistello -> porta d'acciaio
      // 1. Doppio scatto metallico serratura
      noiseBurst(0.045, { gain: 0.14, delay: 0.0, filterFreq: 1900 });
      tone(1350, 0.04, { type: 'square', gain: 0.05, delay: 0.0, slideTo: 920 });
      noiseBurst(0.05, { gain: 0.16, delay: 0.11, filterFreq: 1500 });
      tone(1120, 0.045, { type: 'square', gain: 0.055, delay: 0.11, slideTo: 740 });
      // 2. Tonfo pesante del chiavistello in acciaio
      tone(115, 0.24, { type: 'triangle', gain: 0.24, delay: 0.21, slideTo: 36 });
      tone(290, 0.12, { type: 'sawtooth', gain: 0.09, delay: 0.21, slideTo: 120 });
      noiseBurst(0.14, { gain: 0.18, delay: 0.21, filterFreq: 480 });
      // 3. Scorrimento/sfiatamento pesante della porta blindata
      noiseBurst(0.52, { gain: 0.13, delay: 0.30, filterFreq: 320 });
      tone(68, 0.48, { type: 'sawtooth', gain: 0.08, delay: 0.30, slideTo: 44 });
    } else if (kind === 'hit') {
      tone(520, 0.08, { type: 'triangle', gain: 0.09, slideTo: 780 });
    } else if (kind === 'perfect') {
      tone(587.3, 0.08, { type: 'triangle', gain: 0.09 });
      tone(880, 0.14, { type: 'triangle', gain: 0.1, delay: 0.06 });
      tone(1174.7, 0.18, { type: 'sine', gain: 0.09, delay: 0.12 });
    } else if (kind === 'error') {
      tone(190, 0.12, { type: 'sawtooth', gain: 0.09, slideTo: 120 });
      tone(140, 0.16, { type: 'sawtooth', gain: 0.08, delay: 0.09, slideTo: 95 });
    } else if (kind === 'laser') {
      tone(980, 0.11, { type: 'sawtooth', gain: 0.07, slideTo: 240 });
    } else if (kind === 'tick') {
      tone(920, 0.045, { type: 'square', gain: 0.06 });
    } else if (kind === 'boom') {
      noiseBurst(0.45, { gain: 0.16, filterFreq: 420 });
      tone(110, 0.42, { type: 'sawtooth', gain: 0.14, slideTo: 32 });
    } else if (kind === 'hiss') {
      // Soffio felino realistico KHHH-FSSSSSSSHH! di Morgatta (doppio strato aria + sibilo acuto)
      const dur = 0.74;
      const now = c.currentTime;
      const len = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

      // Strato 1: sibilo acuto tra i dentini (FSSSSSSSHH)
      const src1 = c.createBufferSource();
      src1.buffer = buf;
      const hp = c.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2800, now);
      const bp1 = c.createBiquadFilter();
      bp1.type = 'bandpass';
      bp1.frequency.setValueAtTime(5400, now);
      bp1.frequency.exponentialRampToValueAtTime(2700, now + dur);
      bp1.Q.setValueAtTime(1.3, now);
      const g1 = c.createGain();
      g1.gain.setValueAtTime(0.0001, now);
      g1.gain.linearRampToValueAtTime(0.14, now + 0.065);
      g1.gain.setValueAtTime(0.12, now + 0.34);
      g1.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src1.connect(hp);
      hp.connect(bp1);
      bp1.connect(g1);
      g1.connect(c.destination);
      src1.start(now);
      src1.stop(now + dur + 0.02);

      // Strato 2: soffio d'aria dalla gola (KHHHH)
      const src2 = c.createBufferSource();
      src2.buffer = buf;
      const bp2 = c.createBiquadFilter();
      bp2.type = 'bandpass';
      bp2.frequency.setValueAtTime(1850, now);
      bp2.frequency.exponentialRampToValueAtTime(1100, now + dur);
      bp2.Q.setValueAtTime(2.0, now);
      const g2 = c.createGain();
      g2.gain.setValueAtTime(0.0001, now);
      g2.gain.linearRampToValueAtTime(0.08, now + 0.05);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.88);
      src2.connect(bp2);
      bp2.connect(g2);
      g2.connect(c.destination);
      src2.start(now);
      src2.stop(now + dur + 0.02);
    } else if (kind === 'heartbeat') {
      tone(72, 0.16, { type: 'sine', gain: 0.3, slideTo: 40 });
      tone(62, 0.2, { type: 'sine', gain: 0.24, delay: 0.24, slideTo: 34 });
    } else if (kind === 'missionStart') {
      // Entrata in missione: rotore che accelera, due colpi di tamburo e squillo tattico
      [0, 0.09, 0.17, 0.24, 0.3, 0.35].forEach((delay, i) => {
        noiseBurst(0.05, { gain: 0.05 + i * 0.012, delay, filterFreq: 500 + i * 180 });
      });
      tone(180, 0.6, { type: 'sawtooth', gain: 0.05, slideTo: 720 });
      [0.5, 0.74].forEach(delay => {
        tone(120, 0.3, { type: 'triangle', gain: 0.28, delay, slideTo: 38 });
        noiseBurst(0.18, { gain: 0.16, delay, filterFreq: 380 });
      });
      [392, 587.3, 784].forEach((f, i) => {
        tone(f, 0.75, { type: 'sawtooth', gain: 0.045, delay: 0.98 + i * 0.05 });
      });
    } else if (kind === 'bossLaugh') {
      // Risata malefica MUA-HA-HA-HA di Cat-President Trumper!
      const notes = [295, 255, 225, 190, 155];
      notes.forEach((f, i) => {
        tone(f, 0.13, { type: 'sawtooth', gain: 0.11, delay: i * 0.13, slideTo: f * 0.78 });
        tone(f * 1.5, 0.09, { type: 'square', gain: 0.045, delay: i * 0.13 + 0.02, slideTo: f * 1.15 });
      });
    } else if (kind === 'victory') {
      const fanfare = [523.3, 659.3, 784, 1046.5];
      fanfare.forEach((f, i) => {
        tone(f, i === 3 ? 0.42 : 0.14, { type: 'triangle', gain: 0.11, delay: i * 0.12 });
      });
    }
  }

  function isMuted() { return muted; }
  function isMusicMuted() { return musicMuted; }
  function getTrack() { return currentTrack; }

  function toggleMute() {
    muted = !muted;
    try { localStorage.setItem(AUDIO_MUTE_KEY, muted ? '1' : '0'); } catch {}
    if (muted) {
      stopMusic();
    } else {
      ensureCtx();
      if (!musicMuted) startMusicLoop();
      playSfx('click');
    }
    return muted;
  }

  function toggleMusicMute() {
    musicMuted = !musicMuted;
    try { localStorage.setItem(MUSIC_MUTE_KEY, musicMuted ? '1' : '0'); } catch {}
    if (musicMuted) {
      stopMusic();
    } else if (!muted) {
      ensureCtx();
      startMusicLoop();
    }
    if (!muted) playSfx('click');
    return musicMuted;
  }

  return { playMusic, stopMusic, getTrack, playSfx, toggleMute, isMuted, toggleMusicMute, isMusicMuted, unlockFromGesture };
})();

function sfx(kind) {
  AudioEngine.playSfx(kind);
}

function setMusic(track) {
  AudioEngine.playMusic(track);
}
