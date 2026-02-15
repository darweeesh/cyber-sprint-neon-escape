import React, { useState } from 'react';
import { COLORS, SKINS, UPGRADES } from './GameConstants';

export default function ShopScreen({ save, onBuySkin, onBuyUpgrade, onEquipSkin, onBack }) {
  const [tab, setTab] = useState('skins');

  return (
    <div className="absolute inset-0 z-20 overflow-y-auto" style={{ background: '#050520' }}>
      <div className="p-4 pb-20 max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={onBack} className="text-sm active:scale-95" style={{ color: '#8899aa' }}>
            ← Back
          </button>
          <h2 className="text-lg font-bold" style={{ color: COLORS.neonCyan }}>SHOP</h2>
          <div className="flex items-center gap-1 px-3 py-1 rounded-full" style={{ background: 'rgba(0,240,255,0.1)', border: '1px solid rgba(0,240,255,0.2)' }}>
            <span>💎</span>
            <span className="text-sm font-bold" style={{ color: COLORS.neonCyan }}>{save.crystals}</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          {['skins', 'upgrades'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="flex-1 py-2 rounded-lg text-sm font-bold transition-all"
              style={{
                background: tab === t ? 'rgba(0,240,255,0.15)' : 'rgba(255,255,255,0.03)',
                color: tab === t ? COLORS.neonCyan : '#556677',
                border: tab === t ? `1px solid ${COLORS.neonCyan}44` : '1px solid transparent',
              }}>
              {t === 'skins' ? '👤 Skins' : '⚡ Upgrades'}
            </button>
          ))}
        </div>

        {/* Skins */}
        {tab === 'skins' && (
          <div className="space-y-2">
            {SKINS.map(skin => {
              const owned = save.unlockedSkins.includes(skin.id);
              const equipped = save.equippedSkin === skin.id;
              const canAfford = save.crystals >= skin.cost;
              return (
                <div key={skin.id} className="p-3 rounded-xl flex items-center gap-3"
                  style={{ background: 'rgba(255,255,255,0.03)', border: equipped ? `1px solid ${COLORS.neonCyan}44` : '1px solid rgba(255,255,255,0.05)' }}>
                  {/* Preview */}
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: skin.color + '33', border: `2px solid ${skin.color}` }}>
                    <div className="w-4 h-6 rounded-sm" style={{ background: skin.color }} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate" style={{ color: '#ddeeff' }}>{skin.name}</p>
                    <p className="text-[10px] truncate" style={{ color: '#667788' }}>{skin.desc}</p>
                    {skin.lore && (
                      <p className="text-[9px] italic mt-0.5 truncate" style={{ color: '#445566' }}>"{skin.lore}"</p>
                    )}
                    {skin.milestone && (
                      <p className="text-[9px] mt-0.5" style={{ color: COLORS.neonYellow }}>🔒 {skin.milestone}</p>
                    )}
                  </div>

                  <div>
                    {equipped ? (
                      <span className="text-[10px] px-3 py-1 rounded-full font-bold"
                        style={{ background: `${COLORS.neonCyan}22`, color: COLORS.neonCyan }}>
                        EQUIPPED
                      </span>
                    ) : owned ? (
                      <button onClick={() => onEquipSkin(skin.id)}
                        className="text-[10px] px-3 py-1.5 rounded-full font-bold active:scale-95"
                        style={{ background: 'rgba(255,255,255,0.1)', color: '#aabbcc' }}>
                        EQUIP
                      </button>
                    ) : (
                      <button onClick={() => canAfford && onBuySkin(skin.id)}
                        className="text-[10px] px-3 py-1.5 rounded-full font-bold active:scale-95"
                        style={{
                          background: canAfford ? `linear-gradient(135deg, ${COLORS.neonCyan}, ${COLORS.neonMagenta})` : 'rgba(255,255,255,0.05)',
                          color: canAfford ? '#fff' : '#445566',
                          opacity: canAfford ? 1 : 0.6,
                        }}>
                        💎 {skin.cost}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Upgrades */}
        {tab === 'upgrades' && (
          <div className="space-y-2">
            {UPGRADES.map(upg => {
              const level = save.upgrades?.[upg.id] || 0;
              const maxed = level >= upg.maxLevel;
              const cost = Math.floor(upg.baseCost * Math.pow(upg.costMultiplier, level));
              const canAfford = save.crystals >= cost;
              return (
                <div key={upg.id} className="p-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-bold" style={{ color: '#ddeeff' }}>
                        {upg.icon} {upg.name}
                      </p>
                      <p className="text-[10px]" style={{ color: '#667788' }}>{upg.desc}</p>
                    </div>
                    <div className="text-right">
                      {maxed ? (
                        <span className="text-[10px] px-3 py-1 rounded-full font-bold"
                          style={{ background: 'rgba(0,255,136,0.15)', color: COLORS.neonGreen }}>
                          MAX
                        </span>
                      ) : (
                        <button onClick={() => canAfford && onBuyUpgrade(upg.id)}
                          className="text-[10px] px-3 py-1.5 rounded-full font-bold active:scale-95"
                          style={{
                            background: canAfford ? `linear-gradient(135deg, ${COLORS.neonCyan}, ${COLORS.neonMagenta})` : 'rgba(255,255,255,0.05)',
                            color: canAfford ? '#fff' : '#445566',
                          }}>
                          💎 {cost}
                        </button>
                      )}
                    </div>
                  </div>
                  {/* Level bar */}
                  <div className="flex gap-1 mt-2">
                    {Array(upg.maxLevel).fill(0).map((_, i) => (
                      <div key={i} className="flex-1 h-1.5 rounded-full"
                        style={{ background: i < level ? COLORS.neonCyan : 'rgba(255,255,255,0.1)' }} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}