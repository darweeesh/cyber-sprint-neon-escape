// Web Audio API sound system
let audioCtx = null;
let musicOsc = null;
let musicGain = null;
let musicPlaying = false;

function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function playJump() {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(600, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.15);
}

export function playCrystal() {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.08);
  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.12);
}

export function playHit() {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(200, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.3);
  gain.gain.setValueAtTime(0.2, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.3);
}

export function playPowerUp() {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(400, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(1600, ctx.currentTime + 0.25);
  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.3);
}

export function playDeath() {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(300, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.6);
  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.6);
}

export function playMenu() {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(523, ctx.currentTime);
  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.1);
}

let bassOsc, bassGain, padOsc, padGain, arpOsc, arpGain;
let arpInterval = null;

export function startMusic(speedMultiplier = 1) {
  if (musicPlaying) return;
  const ctx = getCtx();
  musicPlaying = true;

  // Bass drone
  bassOsc = ctx.createOscillator();
  bassGain = ctx.createGain();
  bassOsc.type = 'sawtooth';
  bassOsc.frequency.value = 55;
  bassGain.gain.value = 0.06;
  bassOsc.connect(bassGain).connect(ctx.destination);
  bassOsc.start();

  // Pad
  padOsc = ctx.createOscillator();
  padGain = ctx.createGain();
  padOsc.type = 'triangle';
  padOsc.frequency.value = 220;
  padGain.gain.value = 0.03;
  padOsc.connect(padGain).connect(ctx.destination);
  padOsc.start();

  // Arp sequence
  const notes = [330, 440, 523, 660, 523, 440];
  let noteIdx = 0;
  arpOsc = ctx.createOscillator();
  arpGain = ctx.createGain();
  arpOsc.type = 'square';
  arpOsc.frequency.value = notes[0];
  arpGain.gain.value = 0.04;
  arpOsc.connect(arpGain).connect(ctx.destination);
  arpOsc.start();

  arpInterval = setInterval(() => {
    noteIdx = (noteIdx + 1) % notes.length;
    if (arpOsc) arpOsc.frequency.value = notes[noteIdx];
  }, 200 / speedMultiplier);
}

export function updateMusicSpeed(speedMultiplier) {
  if (!musicPlaying) return;
  if (bassOsc) bassOsc.frequency.value = 55 * (1 + (speedMultiplier - 1) * 0.1);
  if (padOsc) padOsc.frequency.value = 220 * (1 + (speedMultiplier - 1) * 0.05);
  if (arpInterval) {
    clearInterval(arpInterval);
    const notes = [330, 440, 523, 660, 523, 440];
    let noteIdx = 0;
    arpInterval = setInterval(() => {
      noteIdx = (noteIdx + 1) % notes.length;
      if (arpOsc) arpOsc.frequency.value = notes[noteIdx];
    }, Math.max(80, 200 / speedMultiplier));
  }
}

export function stopMusic() {
  musicPlaying = false;
  if (arpInterval) { clearInterval(arpInterval); arpInterval = null; }
  [bassOsc, padOsc, arpOsc].forEach(osc => {
    if (osc) { try { osc.stop(); } catch(e) {} }
  });
  bassOsc = padOsc = arpOsc = null;
}

export function vibrate(ms = 30) {
  if (navigator.vibrate) navigator.vibrate(ms);
}