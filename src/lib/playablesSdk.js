// Thin wrapper around the YouTube Playables SDK (window.ytgame).
// Falls back to localStorage / no-ops when running outside Playables
// (local dev, GitHub Pages, etc.) so the game behaves identically either way.

const SAVE_KEY = 'cybersprint_save';

export function inPlayablesEnv() {
  return typeof window !== 'undefined' && typeof window.ytgame !== 'undefined' && !!window.ytgame.IN_PLAYABLES_ENV;
}

// MUST be called once rendering has started (e.g. splash/menu frame painted).
export function firstFrameReady() {
  if (inPlayablesEnv()) window.ytgame.game.firstFrameReady();
}

// MUST be called once the game is interactive. Only call after firstFrameReady.
export function gameReady() {
  if (inPlayablesEnv()) window.ytgame.game.gameReady();
}

export async function loadSavedData() {
  if (inPlayablesEnv()) {
    const raw = await window.ytgame.game.loadData();
    return raw ? JSON.parse(raw) : null;
  }
  const raw = localStorage.getItem(SAVE_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function saveData(data) {
  const serialized = JSON.stringify(data);
  if (inPlayablesEnv()) {
    await window.ytgame.game.saveData(serialized);
    return;
  }
  localStorage.setItem(SAVE_KEY, serialized);
}

// Fires cb() on pause, resume. Game MUST stop all execution (loop/audio/input)
// on pause and only resume on the matching callback.
export function onPause(cb) {
  if (inPlayablesEnv()) return window.ytgame.system.onPause(cb);
  return () => {};
}

export function onResume(cb) {
  if (inPlayablesEnv()) return window.ytgame.system.onResume(cb);
  return () => {};
}

export function isAudioEnabled() {
  if (inPlayablesEnv()) return window.ytgame.system.isAudioEnabled();
  return true;
}

export function onAudioEnabledChange(cb) {
  if (inPlayablesEnv()) return window.ytgame.system.onAudioEnabledChange(cb);
  return () => {};
}

export function sendScore(value) {
  if (inPlayablesEnv()) window.ytgame.engagement.sendScore({ value: Math.floor(value) });
}
