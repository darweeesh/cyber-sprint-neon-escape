// Save/Load system using localStorage
const SAVE_KEY = 'cybersprint_save';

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

export function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return defaultSave();
  const saved = JSON.parse(raw);
  return { ...defaultSave(), ...saved };
}

export function saveGame(data) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

export function resetProgress() {
  localStorage.removeItem(SAVE_KEY);
  return defaultSave();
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