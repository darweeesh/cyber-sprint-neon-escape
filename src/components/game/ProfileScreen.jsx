import React, { useState } from 'react';
import { COLORS, SKINS, ACHIEVEMENTS, MEDAL_COLORS } from './GameConstants';

export default function ProfileScreen({ save, onChangeName, onReset, onBack }) {
  const [name, setName] = useState(save.playerName || 'Runner-77');
  const [showConfirm, setShowConfirm] = useState(false);
  const [editing, setEditing] = useState(false);

  const equippedSkin = SKINS.find(s => s.id === save.equippedSkin) || SKINS[0];

  const handleSaveName = () => {
    const trimmed = name.trim();
    if (trimmed) {
      onChangeName(trimmed);
      setEditing(false);
    }
  };

  return (
    <div className="absolute inset-0 z-20 overflow-y-auto" style={{ background: '#050520' }}>
      <div className="p-4 pb-20 max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={onBack} className="text-sm active:scale-95" style={{ color: '#8899aa' }}>← Back</button>
          <h2 className="text-lg font-bold" style={{ color: COLORS.neonCyan }}>PROFILE</h2>
          <div style={{ width: 40 }} />
        </div>

        {/* Name */}
        <div className="p-4 rounded-xl mb-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <p className="text-[10px] mb-2" style={{ color: '#667788' }}>RUNNER ID</p>
          {editing ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value.slice(0, 20))}
                className="flex-1 px-3 py-2 rounded-lg text-sm font-bold outline-none"
                style={{ background: 'rgba(255,255,255,0.08)', color: '#fff', border: `1px solid ${COLORS.neonCyan}44` }}
                autoFocus
                maxLength={20}
              />
              <button onClick={handleSaveName} className="px-4 py-2 rounded-lg text-sm font-bold active:scale-95"
                style={{ background: COLORS.neonCyan + '22', color: COLORS.neonCyan }}>
                Save
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <p className="text-lg font-bold" style={{ color: '#ddeeff' }}>{save.playerName}</p>
              <button onClick={() => setEditing(true)} className="text-xs active:scale-95" style={{ color: COLORS.neonCyan }}>
                Edit
              </button>
            </div>
          )}
        </div>

        {/* Equipped skin */}
        <div className="p-4 rounded-xl mb-4 flex items-center gap-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="w-12 h-12 rounded-lg flex items-center justify-center"
            style={{ background: equippedSkin.color + '33', border: `2px solid ${equippedSkin.color}` }}>
            <div className="w-5 h-8 rounded-sm" style={{ background: equippedSkin.color }} />
          </div>
          <div>
            <p className="text-sm font-bold" style={{ color: '#ddeeff' }}>{equippedSkin.name}</p>
            <p className="text-[10px]" style={{ color: '#667788' }}>Currently equipped</p>
          </div>
        </div>

        {/* Stats */}
        <div className="p-4 rounded-xl mb-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <p className="text-[10px] mb-3" style={{ color: '#667788' }}>STATS</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Total Runs', value: save.totalRuns },
              { label: 'Best Distance', value: `${Math.floor(save.bestDistance)}m` },
              { label: 'High Score', value: Math.floor(save.highScore).toLocaleString() },
              { label: 'Total Crystals', value: save.totalCrystals.toLocaleString() },
              { label: 'Total Distance', value: `${Math.floor(save.totalDistance)}m` },
              { label: 'Skins Unlocked', value: save.unlockedSkins.length },
            ].map((s, i) => (
              <div key={i}>
                <p className="text-[10px]" style={{ color: '#556677' }}>{s.label}</p>
                <p className="text-sm font-bold" style={{ color: '#aabbcc' }}>{s.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div className="p-4 rounded-xl mb-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <p className="text-[10px] mb-3" style={{ color: '#667788' }}>ACHIEVEMENTS</p>
          <div className="space-y-2">
            {ACHIEVEMENTS.map(ach => {
              const completed = save.achievements?.includes(ach.id);
              return (
                <div key={ach.id} className="flex items-center gap-2 py-1">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px]"
                    style={{ background: completed ? MEDAL_COLORS[ach.medal] + '33' : 'rgba(255,255,255,0.05)', color: completed ? MEDAL_COLORS[ach.medal] : '#445566' }}>
                    {completed ? '✓' : '○'}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold" style={{ color: completed ? '#aabbcc' : '#556677' }}>{ach.name}</p>
                    <p className="text-[9px]" style={{ color: '#445566' }}>{ach.desc}</p>
                  </div>
                  <span className="text-[9px]" style={{ color: completed ? COLORS.neonGreen : '#334455' }}>
                    +{ach.reward}💎
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reset */}
        <div className="p-4 rounded-xl" style={{ background: 'rgba(255,0,0,0.05)', border: '1px solid rgba(255,0,0,0.1)' }}>
          <p className="text-[10px] mb-2" style={{ color: '#884444' }}>DANGER ZONE</p>
          {!showConfirm ? (
            <button onClick={() => setShowConfirm(true)}
              className="w-full py-2 rounded-lg text-xs font-bold active:scale-95"
              style={{ background: 'rgba(255,0,0,0.15)', color: '#ff4444' }}>
              Reset All Progress
            </button>
          ) : (
            <div>
              <p className="text-xs mb-2" style={{ color: '#ff6666' }}>
                This will permanently delete ALL your data. Continue?
              </p>
              <div className="flex gap-2">
                <button onClick={() => setShowConfirm(false)}
                  className="flex-1 py-2 rounded-lg text-xs font-bold active:scale-95"
                  style={{ background: 'rgba(255,255,255,0.05)', color: '#8899aa' }}>
                  Cancel
                </button>
                <button onClick={onReset}
                  className="flex-1 py-2 rounded-lg text-xs font-bold active:scale-95"
                  style={{ background: '#ff0033', color: '#fff' }}>
                  DELETE ALL
                </button>
              </div>
            </div>
          )}
          <p className="text-[8px] mt-2" style={{ color: '#443333' }}>
            All data is stored locally on your device. No server data to delete.
          </p>
        </div>
      </div>
    </div>
  );
}