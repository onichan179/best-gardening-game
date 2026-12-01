// KEBUN MUSIM — sound: tiny WebAudio bleeps, no audio files.
// Everything is synthesised, so the game stays offline and self contained.
'use strict';

let ctx = null;

function audio() {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch (e) {
    return null;
  }
}

// One short note: oscillator + quick fade so clicks never ring.
function note(g, freq, dur, type, vol, when) {
  if (g.muted) return;
  const ac = audio();
  if (!ac) return;
  try {
    const t = ac.currentTime + (when || 0);
    const o = ac.createOscillator();
    const gn = ac.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    gn.gain.setValueAtTime(0, t);
    gn.gain.linearRampToValueAtTime(vol || 0.12, t + 0.01);
    gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(gn).connect(ac.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch (e) { /* sound is decoration; a failure never breaks the game */ }
}

function sfxPlant(g) { note(g, 220, 0.12, 'triangle', 0.14); note(g, 330, 0.14, 'sine', 0.10, 0.06); }
function sfxWater(g) { note(g, 880, 0.10, 'sine', 0.05); note(g, 660, 0.12, 'sine', 0.05, 0.08); note(g, 520, 0.16, 'sine', 0.05, 0.16); }
function sfxHarvest(g) { note(g, 523, 0.10, 'sine', 0.12); note(g, 659, 0.10, 'sine', 0.12, 0.07); note(g, 784, 0.16, 'sine', 0.12, 0.14); }
function sfxCoin(g) { note(g, 988, 0.09, 'square', 0.05); note(g, 1319, 0.14, 'square', 0.05, 0.06); }
function sfxDay(g) { note(g, 392, 0.14, 'sine', 0.10); note(g, 523, 0.20, 'sine', 0.10, 0.10); }
function sfxError(g) { note(g, 160, 0.15, 'sawtooth', 0.05); }
function sfxClick(g) { note(g, 700, 0.05, 'sine', 0.06); }
