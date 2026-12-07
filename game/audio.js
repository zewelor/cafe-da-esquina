// Café da Esquina — tiny sound engine (WebAudio blips + pt-PT speech synthesis).
(() => {
  let ctx = null;
  let muted = false;
  try { muted = localStorage.getItem('cafe-esquina-muted') === '1'; } catch (_) { /* private mode */ }

  function europeanPortugueseVoice() {
    return window.speechSynthesis?.getVoices().find((voice) => /^pt[-_]pt$/i.test(voice.lang));
  }

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  // Pregenerowane nagrania (game/audio/tts.js → window.CAFE_TTS): graj plik, gdy jest.
  let clip = null;
  function stopClip() {
    try { if (clip) { clip.pause(); clip.currentTime = 0; } } catch (_) { /* ignore */ }
  }
  function playClip(url) {
    stopClip();
    clip = new Audio(url);
    const p = clip.play();
    if (p && p.catch) p.catch(() => {});
    return true;
  }

  function tone(freq, dur = 0.08, type = 'sine', gain = 0.035, delay = 0, slide = 0) {
    const c = ensureCtx();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  const S = {
    get muted() { return muted; },
    setMuted(value) {
      muted = !!value;
      try { localStorage.setItem('cafe-esquina-muted', muted ? '1' : '0'); } catch (_) { /* ignore */ }
      if (muted) {
        stopClip();
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      }
    },
    toggle() { S.setMuted(!muted); return muted; },
    click() { tone(520, 0.045, 'triangle', 0.018); },
    add() { tone(620, 0.06, 'triangle', 0.028, 0, 70); tone(780, 0.05, 'sine', 0.018, 0.04); },
    remove() { tone(330, 0.06, 'triangle', 0.022, 0, -60); },
    hint() { tone(440, 0.08, 'sine', 0.025); tone(660, 0.1, 'sine', 0.018, 0.07); },
    customer() { tone(392, 0.1, 'sine', 0.03); tone(523, 0.14, 'sine', 0.026, 0.11); },
    ok() {
      tone(523, 0.12, 'sine', 0.04);
      tone(659, 0.12, 'sine', 0.038, 0.09);
      tone(784, 0.2, 'sine', 0.04, 0.18);
    },
    coin() { tone(880, 0.05, 'square', 0.014); tone(1175, 0.08, 'square', 0.012, 0.04); },
    err() { tone(150, 0.18, 'sawtooth', 0.028, 0, -35); tone(110, 0.2, 'triangle', 0.025, 0.06); },
    walkout() { tone(220, 0.16, 'triangle', 0.03, 0, -60); tone(165, 0.24, 'sine', 0.026, 0.13, -50); },
    level() { tone(523, 0.11, 'sine', 0.032); tone(659, 0.11, 'sine', 0.03, 0.1); tone(784, 0.11, 'sine', 0.03, 0.2); tone(1046, 0.24, 'sine', 0.032, 0.3); },
    speak(text) {
      if (muted || !text) return false;
      const pre = (window.CAFE_TTS && window.CAFE_TTS[text]) || null;
      if (pre) return playClip(pre);
      try {
        const voice = europeanPortugueseVoice();
        if (!voice) return false;
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'pt-PT';
        u.rate = 0.86;
        u.pitch = 1.02;
        u.voice = voice;
        window.speechSynthesis.speak(u);
        return true;
      } catch (_) { return false; }
    },
    canSpeak() {
      return !!(Object.keys(window.CAFE_TTS || {}).length || europeanPortugueseVoice());
    },
  };

  window.CafeAudio = S;
})();
