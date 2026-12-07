import React, { useMemo, useState, useEffect } from 'react';
import { COLORS, MEDAL_COLORS } from './GameConstants';

// Buttons stay disabled for a moment after the screen appears so a stray
// tap/swipe from the fatal hit can't instantly trigger continue/restart.
const INPUT_LOCK_MS = 700;

const SECTORS = ['Neon District', 'Circuit Valley', 'Firewall Core', 'Data Nexus', 'Quantum Gate', 'Shadow Grid', 'Pulse Highway', 'Chrome Wastes'];
const LOG_MESSAGES = [
  'Runner-77 breach detected',
  'Trace protocol initiated',
  'Sector lockdown engaged',
  'Pursuit drones deployed',
  'Signal lost in static',
  'Firewall breach at node',
  'Memory fragment recovered',
  'Connection terminated',
];

function getMedal(distance) {
  if (distance >= 10000) return { name: 'Platinum', color: MEDAL_COLORS.platinum, icon: '💠' };
  if (distance >= 5000) return { name: 'Gold', color: MEDAL_COLORS.gold, icon: '🥇' };
  if (distance >= 2500) return { name: 'Silver', color: MEDAL_COLORS.silver, icon: '🥈' };
  if (distance >= 500) return { name: 'Bronze', color: MEDAL_COLORS.bronze, icon: '🥉' };
  return null;
}

export default function GameOverScreen({ score, distance, crystals, playerName, isNewHigh, onRestart, onMenu, onRevive, livesLeft }) {
  const medal = useMemo(() => getMedal(distance), [distance]);
  const sector = SECTORS[Math.floor(distance / 500) % SECTORS.length];
  const logMsg = LOG_MESSAGES[Math.floor(Math.random() * LOG_MESSAGES.length)];

  const [locked, setLocked] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLocked(false), INPUT_LOCK_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center"
      style={{ background: 'rgba(5,5,20,0.92)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-xs mx-4 flex flex-col items-center gap-3">
        {/* Banner */}
        <p className="text-2xl font-black tracking-[0.3em]"
          style={{ color: COLORS.neonMagenta, textShadow: `0 0 20px ${COLORS.neonMagenta}, 0 0 40px ${COLORS.neonMagenta}66` }}>
          GAME OVER
        </p>

        {/* Score */}
        <div className="text-center">
          {isNewHigh && (
            <p className="text-xs font-bold mb-1" style={{ color: COLORS.neonYellow, textShadow: `0 0 10px ${COLORS.neonYellow}` }}>
              ⭐ NEW HIGH SCORE ⭐
            </p>
          )}
          <p className="text-3xl font-black" style={{ color: COLORS.neonCyan, textShadow: `0 0 15px ${COLORS.neonCyan}` }}>
            {Math.floor(score).toLocaleString()}
          </p>
        </div>

        {/* Stats */}
        <div className="w-full grid grid-cols-2 gap-2">
          <div className="p-2 rounded-lg text-center" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <p className="text-[10px]" style={{ color: '#667788' }}>Distance</p>
            <p className="text-sm font-bold" style={{ color: '#aabbcc' }}>{Math.floor(distance)}m</p>
          </div>
          <div className="p-2 rounded-lg text-center" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <p className="text-[10px]" style={{ color: '#667788' }}>Crystals</p>
            <p className="text-sm font-bold" style={{ color: COLORS.neonCyan }}>💎 {crystals}</p>
          </div>
        </div>

        {/* Medal */}
        {medal && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg"
            style={{ background: `${medal.color}15`, border: `1px solid ${medal.color}44` }}>
            <span className="text-lg">{medal.icon}</span>
            <span className="text-sm font-bold" style={{ color: medal.color }}>{medal.name} Medal</span>
          </div>
        )}

        {/* Primary action: back to main menu */}
        <button onClick={onMenu} disabled={locked}
          className="w-full py-3 rounded-xl font-black text-base tracking-wider transition-all active:scale-95 disabled:opacity-40"
          style={{
            background: `linear-gradient(135deg, ${COLORS.neonCyan}, ${COLORS.neonMagenta})`,
            color: '#fff',
            boxShadow: `0 0 20px ${COLORS.neonCyan}33`,
          }}>
          ← MAIN MENU
        </button>

        <button onClick={onRestart} disabled={locked}
          className="w-full py-2.5 rounded-lg font-semibold text-sm transition-all active:scale-95 disabled:opacity-40"
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#aabbcc',
          }}>
          ▶ Run Again
        </button>

        {/* Revive option */}
        {livesLeft === 0 && (
          <button onClick={onRevive} disabled={locked}
            className="py-2 text-xs font-semibold transition-all active:scale-95 disabled:opacity-40"
            style={{ color: '#ff8833' }}>
            Watch Ad → +1 Life + Continue
          </button>
        )}

        <p className="text-[9px] font-mono" style={{ color: '#334455' }}>
          {playerName} • Run #{Date.now().toString(36).slice(-6).toUpperCase()}
        </p>
      </div>
    </div>
  );
}