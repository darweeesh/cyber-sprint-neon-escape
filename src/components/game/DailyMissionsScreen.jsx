import React from 'react';
import { COLORS } from './GameConstants';

export default function DailyMissionsScreen({ missions, progress, onBack }) {
  return (
    <div className="absolute inset-0 z-20 overflow-y-auto" style={{ background: '#050520' }}>
      <div className="p-4 pb-20 max-w-md mx-auto">
        <div className="flex items-center justify-between mb-4">
          <button onClick={onBack} className="text-sm active:scale-95" style={{ color: '#8899aa' }}>← Back</button>
          <h2 className="text-lg font-bold" style={{ color: COLORS.neonCyan }}>📋 DAILY MISSIONS</h2>
          <div style={{ width: 40 }} />
        </div>

        <p className="text-[10px] mb-4 text-center" style={{ color: '#556677' }}>
          Resets daily at midnight • Complete all for bonus 💎
        </p>

        {(!missions || missions.length === 0) ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-sm" style={{ color: '#667788' }}>Start a run to generate today's missions</p>
          </div>
        ) : (
          <div className="space-y-3">
            {missions.map((mission, i) => {
              const prog = progress[mission.id] || 0;
              const completed = prog >= mission.target;
              const pct = Math.min(1, prog / mission.target);
              return (
                <div key={i} className="p-3 rounded-xl"
                  style={{
                    background: completed ? 'rgba(0,255,136,0.05)' : 'rgba(255,255,255,0.03)',
                    border: completed ? `1px solid ${COLORS.neonGreen}33` : '1px solid rgba(255,255,255,0.05)',
                  }}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold" style={{ color: completed ? COLORS.neonGreen : '#aabbcc' }}>
                      {completed ? '✅ ' : ''}{mission.desc}
                    </p>
                    <span className="text-xs font-bold" style={{ color: completed ? COLORS.neonGreen : COLORS.neonCyan }}>
                      +{mission.reward}💎
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct * 100}%`,
                        background: completed ? COLORS.neonGreen : `linear-gradient(90deg, ${COLORS.neonCyan}, ${COLORS.neonMagenta})`,
                      }} />
                  </div>
                  <p className="text-[10px] mt-1" style={{ color: '#556677' }}>
                    {Math.min(prog, mission.target)} / {mission.target}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}