import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SKINS, UPGRADES, ACHIEVEMENTS, DAILY_MISSIONS } from '../components/game/GameConstants';
import { loadGame, saveGame, resetProgress, updateLeaderboard, getDailyMissions } from '../components/game/SaveSystem';
import { playMenu } from '../components/game/AudioSystem';
import GameCanvas from '../components/game/GameCanvas';
import MainMenu from '../components/game/MainMenu';
import GameOverScreen from '../components/game/GameOverScreen';
import ShopScreen from '../components/game/ShopScreen';
import ProfileScreen from '../components/game/ProfileScreen';
import LeaderboardScreen from '../components/game/LeaderboardScreen';
import DailyMissionsScreen from '../components/game/DailyMissionsScreen';
import SettingsScreen from '../components/game/SettingsScreen';
import NamePrompt from '../components/game/NamePrompt';

export default function CyberSprint() {
  const navigate = useNavigate();
  const location = useLocation();
  const [save, setSave] = useState(() => loadGame());
  const [gameResult, setGameResult] = useState(null);
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [dailyMissions, setDailyMissions] = useState(null);
  const [dailyProgress, setDailyProgress] = useState({});
  const saveRef = useRef(save);

  useEffect(() => { saveRef.current = save; }, [save]);

  // First launch name prompt
  useEffect(() => {
    const raw = localStorage.getItem('cybersprint_save');
    if (!raw) setShowNamePrompt(true);
  }, []);

  // Init daily missions
  useEffect(() => {
    const dm = getDailyMissions(save, DAILY_MISSIONS);
    setDailyMissions(dm.missions);
    setDailyProgress(dm.isNew ? {} : dm.progress);
    if (dm.isNew) {
      const updated = {
        ...save,
        dailyMissions: dm.missions,
        dailyMissionDate: new Date().toDateString(),
        dailyProgress: {},
      };
      setSave(updated);
      saveGame(updated);
    }
  }, []);

  const persist = useCallback((updated) => {
    setSave(updated);
    saveGame(updated);
  }, []);

  const handleNameSubmit = useCallback((name) => {
    setShowNamePrompt(false);
    const updated = { ...saveRef.current, playerName: name };
    persist(updated);
  }, [persist]);

  const handlePlay = useCallback(() => {
    if (save.settings.sound) playMenu();
    navigate('/game');
    setGameResult(null);
  }, [save.settings.sound, navigate]);

  const handleGameOver = useCallback((result) => {
    const s = saveRef.current;
    const isNewHigh = result.score > s.highScore;
    const crystalsEarned = result.crystals;

    // Update save
    let updated = {
      ...s,
      crystals: s.crystals + crystalsEarned,
      highScore: Math.max(s.highScore, result.score),
      bestDistance: Math.max(s.bestDistance, result.distance),
      totalRuns: s.totalRuns + 1,
      totalDistance: s.totalDistance + result.distance,
      totalCrystals: s.totalCrystals + crystalsEarned,
      leaderboard: updateLeaderboard(s.leaderboard, s.playerName, result.score, result.distance),
    };

    // Check achievements
    const newAchievements = [...(updated.achievements || [])];
    let achievementRewards = 0;
    ACHIEVEMENTS.forEach(ach => {
      if (newAchievements.includes(ach.id)) return;
      let val = 0;
      if (ach.type === 'distance') val = result.distance;
      else if (ach.type === 'runCrystals') val = result.crystals;
      else if (ach.type === 'totalRuns') val = updated.totalRuns;
      else if (ach.type === 'noDamageDistance') val = result.noDamage ? result.distance : 0;
      else if (ach.type === 'skinsUnlocked') val = updated.unlockedSkins.length;
      if (val >= ach.target) {
        newAchievements.push(ach.id);
        achievementRewards += ach.reward;
      }
    });
    updated.achievements = newAchievements;
    updated.crystals += achievementRewards;

    // Platinum count
    updated.platinumCount = newAchievements.filter(id => {
      const ach = ACHIEVEMENTS.find(a => a.id === id);
      return ach && ach.medal === 'platinum';
    }).length;

    // Daily mission progress
    const today = new Date().toDateString();
    if (updated.dailyMissionDate === today && updated.dailyMissions) {
      const dp = { ...(updated.dailyProgress || {}) };
      updated.dailyMissions.forEach(m => {
        const prev = dp[m.id] || 0;
        if (m.type === 'dailyCrystals') dp[m.id] = prev + result.crystals;
        else if (m.type === 'dailyDistance') dp[m.id] = prev + result.distance;
        else if (m.type === 'dailyRuns') dp[m.id] = prev + 1;
        else if (m.type === 'noShieldDistance') dp[m.id] = result.usedShield ? prev : Math.max(prev, result.distance);
        else if (m.type === 'runCrystals') dp[m.id] = Math.max(prev, result.crystals);
        else if (m.type === 'runPowerups') dp[m.id] = Math.max(prev, result.runPowerups);
        else if (m.type === 'runLaneSwitches') dp[m.id] = Math.max(prev, result.runLaneSwitches);
        else if (m.type === 'distance') dp[m.id] = Math.max(prev, result.distance);
      });

      // Award daily mission rewards
      updated.dailyMissions.forEach(m => {
        const wasDone = (updated.dailyProgress?.[m.id] || 0) >= m.target;
        const nowDone = (dp[m.id] || 0) >= m.target;
        if (!wasDone && nowDone) {
          updated.crystals += m.reward;
        }
      });

      updated.dailyProgress = dp;
      setDailyProgress(dp);
    }

    persist(updated);
    setGameResult({ ...result, isNewHigh });
    navigate('/gameover');
  }, [persist, navigate]);

  const handleRevive = useCallback(() => {
    // Simulated ad revive
    navigate('/game');
    setGameResult(null);
  }, [navigate]);

  const handleBuySkin = useCallback((skinId) => {
    const s = saveRef.current;
    const skin = SKINS.find(sk => sk.id === skinId);
    if (!skin || s.crystals < skin.cost || s.unlockedSkins.includes(skinId)) return;
    const updated = {
      ...s,
      crystals: s.crystals - skin.cost,
      unlockedSkins: [...s.unlockedSkins, skinId],
      equippedSkin: skinId,
    };
    persist(updated);
  }, [persist]);

  const handleEquipSkin = useCallback((skinId) => {
    persist({ ...saveRef.current, equippedSkin: skinId });
  }, [persist]);

  const handleBuyUpgrade = useCallback((upgradeId) => {
    const s = saveRef.current;
    const upg = UPGRADES.find(u => u.id === upgradeId);
    if (!upg) return;
    const level = s.upgrades?.[upgradeId] || 0;
    if (level >= upg.maxLevel) return;
    const cost = Math.floor(upg.baseCost * Math.pow(upg.costMultiplier, level));
    if (s.crystals < cost) return;
    const updated = {
      ...s,
      crystals: s.crystals - cost,
      upgrades: { ...s.upgrades, [upgradeId]: level + 1 },
    };
    persist(updated);
  }, [persist]);

  const handleChangeName = useCallback((name) => {
    persist({ ...saveRef.current, playerName: name });
  }, [persist]);

  const handleResetProgress = useCallback(() => {
    const fresh = resetProgress();
    setSave(fresh);
    navigate('/');
  }, [navigate]);

  const handleToggleSetting = useCallback((key) => {
    const s = saveRef.current;
    const updated = {
      ...s,
      settings: { ...s.settings, [key]: !s.settings[key] },
    };
    persist(updated);
  }, [persist]);

  const soundEnabled = save.settings?.sound !== false;
  const musicEnabled = save.settings?.music !== false;

  const slideVariants = {
    initial: { x: '100%', opacity: 0 },
    animate: { x: 0, opacity: 1 },
    exit: { x: '-100%', opacity: 0 },
  };

  const transition = { type: 'spring', stiffness: 300, damping: 30 };

  return (
    <div className="fixed inset-0 overflow-hidden select-none"
      style={{
        background: 'var(--bg-primary, #050520)',
        overscrollBehaviorY: 'none',
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}>
      <style>{`
        :root {
          --bg-primary: #050520;
          --bg-secondary: #0a0a2e;
          --text-primary: #ffffff;
          --text-secondary: #aabbcc;
        }
        @media (prefers-color-scheme: dark) {
          :root {
            --bg-primary: #050520;
            --bg-secondary: #0a0a2e;
            --text-primary: #ffffff;
            --text-secondary: #aabbcc;
          }
        }
      `}</style>
      <div className="relative w-full h-full max-w-lg mx-auto">
        {showNamePrompt && (
          <NamePrompt onSubmit={handleNameSubmit} />
        )}

        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={
              !showNamePrompt ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full">
                  <MainMenu
                    save={save}
                    onPlay={handlePlay}
                    onShop={() => navigate('/shop')}
                    onProfile={() => navigate('/profile')}
                    onLeaderboard={() => navigate('/leaderboard')}
                    onDailyMissions={() => navigate('/missions')}
                    onSettings={() => navigate('/settings')}
                  />
                </motion.div>
              ) : null
            } />

            <Route path="/game" element={
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full">
                <GameCanvas
                  save={save}
                  skinId={save.equippedSkin}
                  soundEnabled={soundEnabled}
                  musicEnabled={musicEnabled}
                  onGameOver={handleGameOver}
                />
              </motion.div>
            } />

            <Route path="/gameover" element={
              gameResult ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="h-full">
                  <GameOverScreen
                    score={gameResult.score}
                    distance={gameResult.distance}
                    crystals={gameResult.crystals}
                    playerName={save.playerName}
                    isNewHigh={gameResult.isNewHigh}
                    livesLeft={gameResult.lives}
                    onRestart={handlePlay}
                    onMenu={() => navigate('/')}
                    onRevive={handleRevive}
                  />
                </motion.div>
              ) : null
            } />

            <Route path="/shop" element={
              <motion.div
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={transition}
                className="h-full">
                <ShopScreen
                  save={save}
                  onBuySkin={handleBuySkin}
                  onBuyUpgrade={handleBuyUpgrade}
                  onEquipSkin={handleEquipSkin}
                  onBack={() => navigate('/')}
                />
              </motion.div>
            } />

            <Route path="/profile" element={
              <motion.div
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={transition}
                className="h-full">
                <ProfileScreen
                  save={save}
                  onChangeName={handleChangeName}
                  onReset={handleResetProgress}
                  onBack={() => navigate('/')}
                />
              </motion.div>
            } />

            <Route path="/leaderboard" element={
              <motion.div
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={transition}
                className="h-full">
                <LeaderboardScreen
                  leaderboard={save.leaderboard}
                  onBack={() => navigate('/')}
                  onRefresh={() => {
                    const updated = loadGame();
                    setSave(updated);
                  }}
                />
              </motion.div>
            } />

            <Route path="/missions" element={
              <motion.div
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={transition}
                className="h-full">
                <DailyMissionsScreen
                  missions={dailyMissions || save.dailyMissions}
                  progress={dailyProgress}
                  onBack={() => navigate('/')}
                />
              </motion.div>
            } />

            <Route path="/settings" element={
              <motion.div
                variants={slideVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={transition}
                className="h-full">
                <SettingsScreen
                  settings={save.settings || { sound: true, vibration: true, music: true }}
                  onToggle={handleToggleSetting}
                  onBack={() => navigate('/')}
                />
              </motion.div>
            } />
          </Routes>
        </AnimatePresence>
      </div>
    </div>
  );
}