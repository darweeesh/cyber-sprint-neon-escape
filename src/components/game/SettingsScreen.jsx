import React from 'react';
import { COLORS } from './GameConstants';

export default function SettingsScreen({ settings, onToggle, onBack }) {
  const items = [
    { key: 'sound', label: 'Sound Effects', icon: '🔊' },
    { key: 'music', label: 'Music', icon: '🎵' },
    { key: 'vibration', label: 'Vibration', icon: '📳' },
  ];

  return (
    <div className="absolute inset-0 z-20 overflow-y-auto" style={{ background: '#050520' }}>
      <div className="p-4 pb-20 max-w-md mx-auto">
        <div className="flex items-center justify-between mb-4">
          <button onClick={onBack} className="text-sm active:scale-95" style={{ color: '#8899aa' }}>← Back</button>
          <h2 className="text-lg font-bold" style={{ color: COLORS.neonCyan }}>⚙ SETTINGS</h2>
          <div style={{ width: 40 }} />
        </div>

        <div className="space-y-2 mb-6">
          {items.map(item => (
            <div key={item.key} className="flex items-center justify-between p-3 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span className="text-sm" style={{ color: '#aabbcc' }}>{item.icon} {item.label}</span>
              <button onClick={() => onToggle(item.key)}
                className="w-12 h-6 rounded-full relative transition-all"
                style={{ background: settings[item.key] ? COLORS.neonCyan + '44' : 'rgba(255,255,255,0.1)' }}>
                <div className="w-5 h-5 rounded-full absolute top-0.5 transition-all"
                  style={{
                    background: settings[item.key] ? COLORS.neonCyan : '#556677',
                    left: settings[item.key] ? '26px' : '2px',
                  }} />
              </button>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
          <p className="text-[10px] mb-2" style={{ color: '#556677' }}>ABOUT</p>
          <p className="text-xs" style={{ color: '#667788' }}>Cyber Sprint: Neon Escape v1.0</p>
          <p className="text-[10px] mt-1" style={{ color: '#445566' }}>
            All data stored locally on device. No personal information collected.
          </p>
          <p className="text-[10px] mt-1" style={{ color: '#334455' }}>
            © 2026 Neo Tokyo Digital Entertainment
          </p>
        </div>
      </div>
    </div>
  );
}