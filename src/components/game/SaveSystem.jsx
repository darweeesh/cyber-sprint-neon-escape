// Save/Load system — routes through the Playables SDK cloud save when
// running inside Playables, and falls back to localStorage otherwise.
import { loadSavedData, saveData } from '@/lib/playablesSdk';

const defaultSave = () => ({
  playerName: 'Runner-77',
  crystals: 0,
  equippedSkin: 'default',
  unlockedSkins: ['default'],
  upgrades: { magnet: 0, jump: 0, slide: 0, shield: 0, startspeed: 0 },
  highScore: 0,
  bestDistance: 0,
  totalRuns: 0,
  totalDistance: 0,
  totalCrystals: 0,
  achievements: [],
  leaderboard: [],
  dailyMissions: null,
  dailyMissionDate: null,
  dailyProgress: {},
  dailyMissionsCompleted: 0,
  platinumCount: 0,
  loreUnlocked: [],
  settings: { sound: true, vibration: true, music: true },
});

// MUST await loadData before the first saveData call.
let loadPromise = null;

export function loadGame() {
  loadPromise = loadSavedData();
  return defaultSave();
}

export async function loadGameAsync() {
  const saved = await (loadPromise ?? loadSavedData());
  return { ...defaultSave(), ...(saved || {}) };
}

export async function saveGame(data) {
  await (loadPromise ?? Promise.resolve());
  await saveData(data);
}

export function resetProgress() {
  const fresh = defaultSave();
  saveData(fresh);
  return fresh;
}

export function updateLeaderboard(leaderboard, name, score, distance) {
  const entry = { name, score, distance, date: Date.now() };
  const updated = [...leaderboard, entry]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
  return updated;
}

export function getDailyMissions(save, allMissions) {
  const today = new Date().toDateString();
  if (save.dailyMissionDate === today && save.dailyMissions) {
    return { missions: save.dailyMissions, progress: save.dailyProgress || {} };
  }
  // Pick 3 random missions
  const shuffled = [...allMissions].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, 3).map(m => ({ ...m }));
  return { missions: picked, progress: {}, isNew: true };
}
