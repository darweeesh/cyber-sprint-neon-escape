// Game Constants & Configuration
export const CANVAS_WIDTH = 400;
export const CANVAS_HEIGHT = 700;

export const LANES = [CANVAS_WIDTH * 0.2, CANVAS_WIDTH * 0.5, CANVAS_WIDTH * 0.8];
export const LANE_WIDTH = CANVAS_WIDTH * 0.25;

export const PLAYER = {
  width: 36,
  height: 52,
  slideHeight: 24,
  jumpForce: -14,
  gravity: 0.7,
  groundY: CANVAS_HEIGHT - 120,
  laneTransitionSpeed: 0.2,
};

export const GAME = {
  baseSpeed: 4,
  maxSpeed: 14,
  speedIncrement: 0.003,
  obstacleInterval: 80,
  crystalInterval: 40,
  powerUpChance: 0.03,
  minObstacleGap: 50,
};

export const COLORS = {
  bg: '#0a0a1a',
  bgGradient1: '#0a0a2e',
  bgGradient2: '#1a0a2e',
  neonCyan: '#00f0ff',
  neonMagenta: '#ff00aa',
  neonYellow: '#ffe600',
  neonGreen: '#00ff88',
  neonOrange: '#ff6600',
  neonPurple: '#aa00ff',
  crystal: '#00f0ff',
  obstacle: '#ff0044',
  ground: '#1a1a3a',
  building: '#12122a',
  buildingLight: '#2a2a5a',
  text: '#ffffff',
  textDim: '#8888aa',
  hud: 'rgba(0, 0, 0, 0.6)',
};

export const SKINS = [
  { id: 'default', name: 'Neon Runner', cost: 0, color: '#00f0ff', trail: '#00f0ff', desc: 'Cyan holographic suit', lore: 'Standard issue escape module. Basic but reliable.' },
  { id: 'shadow', name: 'Shadow Phantom', cost: 5000, color: '#8800cc', trail: '#aa00ff', desc: 'Stealth black with purple trails', lore: 'Corporate ghost protocol. Invisible to low-tier scanners.' },
  { id: 'chrome', name: 'Chrome Racer', cost: 8000, color: '#c0c0c0', trail: '#e0e0ff', desc: 'Reflective silver armor', lore: 'Speed-optimized chassis. Built for velocity.' },
  { id: 'plasma', name: 'Plasma Striker', cost: 12000, color: '#ff6600', trail: '#ff9900', desc: 'Orange energy core', lore: 'Overclocked for pursuit evasion. Burns hot.' },
  { id: 'quantum', name: 'Quantum Glitch', cost: 15000, color: '#cc00ff', trail: '#ff00ff', desc: 'Pixelated purple phasing', lore: 'Reality-bending runner. Exists in multiple states.' },
  { id: 'samurai', name: 'Neon Samurai', cost: 13500, color: '#ff0044', trail: '#ff4488', desc: 'Cyber-traditional armor', lore: 'Ancient code warrior. Honor in the machine.' },
  { id: 'hologram', name: 'Hologram Spy', cost: 10000, color: '#4488ff', trail: '#88aaff', desc: 'Translucent blue projection', lore: 'Digital infiltrator. Hard to pin down.' },
  { id: 'dataghost', name: 'Data Ghost', cost: 20000, color: '#00ff44', trail: '#44ff88', desc: 'Green matrix patterns', lore: 'Pure information entity. No physical form.' },
  { id: 'arcwelder', name: 'Arc Welder', cost: 16000, color: '#0088ff', trail: '#44aaff', desc: 'Electric blue sparks', lore: 'Network disruptor. Fries everything nearby.' },
  { id: 'void', name: 'Void Strider', cost: 25000, color: '#220044', trail: '#4400aa', desc: 'Black with starfield effects', lore: 'Darkness incarnate. From the deep web.' },
  { id: 'biotech', name: 'Bio-Tech', cost: 18000, color: '#00cc88', trail: '#00ffaa', desc: 'Organic circuitry glow', lore: 'Hybrid evolution. Part code, part life.' },
  { id: 'titan', name: 'Titan Frame', cost: 30000, color: '#888888', trail: '#aaaacc', desc: 'Heavy armored', lore: 'Industrial class. Built to endure.', milestone: 'Reach 5000m' },
  { id: 'pixel', name: 'Pixel Legacy', cost: 7500, color: '#44ff44', trail: '#88ff88', desc: 'Retro 8-bit style', lore: 'Archive recovery. Nostalgic protocols.' },
  { id: 'solar', name: 'Solar Flare', cost: 22000, color: '#ffcc00', trail: '#ffee44', desc: 'Gold/yellow radiance', lore: 'Fusion-powered. Blinding speed.' },
  { id: 'eclipse', name: 'Eclipse Entity', cost: 35000, color: '#110022', trail: '#ff4400', desc: 'Black with corona', lore: 'Perfect stealth. Complete 7 dailies.', milestone: 'Complete 7 daily missions' },
  { id: 'legendary', name: 'Legendary 77', cost: 50000, color: '#ff00ff', trail: '#00ffff', desc: 'Rainbow prismatic', lore: 'The one who escaped. Earn 10 Platinum medals.', milestone: '10 Platinum medals', rainbow: true },
];

export const UPGRADES = [
  { id: 'magnet', name: 'Crystal Magnet', desc: 'Increases magnet pull range', baseCost: 100, costMultiplier: 1.5, maxLevel: 5, icon: '🧲' },
  { id: 'jump', name: 'Jump Boost', desc: 'Higher jumps for more airtime', baseCost: 150, costMultiplier: 1.5, maxLevel: 5, icon: '⬆️' },
  { id: 'slide', name: 'Slide Duration', desc: 'Longer slides under obstacles', baseCost: 200, costMultiplier: 1.5, maxLevel: 5, icon: '⬇️' },
  { id: 'shield', name: 'Shield Duration', desc: 'Shield power-up lasts longer', baseCost: 175, costMultiplier: 1.5, maxLevel: 5, icon: '🛡️' },
  { id: 'startspeed', name: 'Head Start', desc: 'Start runs at higher speed for more crystals', baseCost: 250, costMultiplier: 1.6, maxLevel: 5, icon: '🚀' },
];

export const ACHIEVEMENTS = [
  { id: 'dist_500', name: 'First Steps', desc: 'Reach 500m', target: 500, type: 'distance', medal: 'bronze', reward: 25 },
  { id: 'dist_1000', name: 'Getting Warmed Up', desc: 'Reach 1000m', target: 1000, type: 'distance', medal: 'bronze', reward: 50 },
  { id: 'dist_2500', name: 'Marathon Runner', desc: 'Reach 2500m', target: 2500, type: 'distance', medal: 'silver', reward: 100 },
  { id: 'dist_5000', name: 'Sector Breaker', desc: 'Reach 5000m', target: 5000, type: 'distance', medal: 'gold', reward: 200 },
  { id: 'dist_10000', name: 'Firewall Escapee', desc: 'Reach 10000m', target: 10000, type: 'distance', medal: 'platinum', reward: 500 },
  { id: 'crystals_100', name: 'Data Collector', desc: 'Collect 100 crystals in one run', target: 100, type: 'runCrystals', medal: 'bronze', reward: 30 },
  { id: 'crystals_500', name: 'Crystal Hoarder', desc: 'Collect 500 crystals in one run', target: 500, type: 'runCrystals', medal: 'silver', reward: 150 },
  { id: 'runs_10', name: 'Persistent', desc: 'Complete 10 runs', target: 10, type: 'totalRuns', medal: 'bronze', reward: 40 },
  { id: 'runs_50', name: 'Dedicated', desc: 'Complete 50 runs', target: 50, type: 'totalRuns', medal: 'silver', reward: 120 },
  { id: 'runs_100', name: 'Obsessed', desc: 'Complete 100 runs', target: 100, type: 'totalRuns', medal: 'gold', reward: 250 },
  { id: 'nohit_1000', name: 'Untouchable', desc: 'Reach 1000m without taking damage', target: 1000, type: 'noDamageDistance', medal: 'gold', reward: 200 },
  { id: 'skins_5', name: 'Fashionista', desc: 'Unlock 5 skins', target: 5, type: 'skinsUnlocked', medal: 'silver', reward: 100 },
];

export const DAILY_MISSIONS = [
  { id: 'collect_200', desc: 'Collect 200 crystals total', target: 200, type: 'dailyCrystals', reward: 75 },
  { id: 'distance_2000', desc: 'Run 2000m total', target: 2000, type: 'dailyDistance', reward: 100 },
  { id: 'runs_5', desc: 'Complete 5 runs', target: 5, type: 'dailyRuns', reward: 60 },
  { id: 'noshield_500', desc: 'Reach 500m without using shield', target: 500, type: 'noShieldDistance', reward: 80 },
  { id: 'collect_50_single', desc: 'Collect 50 crystals in one run', target: 50, type: 'runCrystals', reward: 50 },
  { id: 'powerups_3', desc: 'Collect 3 power-ups in one run', target: 3, type: 'runPowerups', reward: 65 },
  { id: 'lanes_50', desc: 'Switch lanes 50 times in one run', target: 50, type: 'runLaneSwitches', reward: 55 },
  { id: 'distance_1500_single', desc: 'Reach 1500m in a single run', target: 1500, type: 'distance', reward: 90 },
];

export const MEDAL_COLORS = {
  bronze: '#cd7f32',
  silver: '#c0c0c0',
  gold: '#ffd700',
  platinum: '#e5e4e2',
};