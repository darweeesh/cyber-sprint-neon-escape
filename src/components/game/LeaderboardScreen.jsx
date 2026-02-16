import React, { useState, useRef } from 'react';
import { COLORS } from './GameConstants';

export default function LeaderboardScreen({ leaderboard, onBack, onRefresh }) {
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const pullDistance = useRef(0);

  const handleTouchStart = (e) => {
    const scrollTop = e.currentTarget.scrollTop;
    if (scrollTop === 0) {
      startY.current = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e) => {
    const scrollTop = e.currentTarget.scrollTop;
    if (scrollTop === 0 && startY.current) {
      const currentY = e.touches[0].clientY;
      const distance = currentY - startY.current;
      if (distance > 0) {
        pullDistance.current = Math.min(distance, 100);
        e.currentTarget.style.transform = `translateY(${pullDistance.current * 0.5}px)`;
      }
    }
  };

  const handleTouchEnd = (e) => {
    if (pullDistance.current > 60) {
      setRefreshing(true);
      if (onRefresh) onRefresh();
      setTimeout(() => setRefreshing(false), 800);
    }
    pullDistance.current = 0;
    startY.current = 0;
    e.currentTarget.style.transform = '';
  };
  return (
    <div 
      className="absolute inset-0 z-20 overflow-y-auto" 
      style={{ background: '#050520', transition: 'transform 0.2s ease-out' }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}>
      {refreshing && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-30">
          <div className="w-6 h-6 border-2 border-transparent rounded-full animate-spin"
            style={{ borderTopColor: COLORS.neonCyan, borderRightColor: COLORS.neonCyan }} />
        </div>
      )}
      <div className="p-4 pb-20 max-w-md mx-auto">
        <div className="flex items-center justify-between mb-4">
          <button onClick={onBack} className="text-sm active:scale-95" style={{ color: '#8899aa' }}>← Back</button>
          <h2 className="text-lg font-bold" style={{ color: COLORS.neonCyan }}>🏆 LEADERBOARD</h2>
          <div style={{ width: 40 }} />
        </div>

        {(!leaderboard || leaderboard.length === 0) ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">🏁</p>
            <p className="text-sm" style={{ color: '#667788' }}>No runs recorded yet</p>
            <p className="text-xs mt-1" style={{ color: '#445566' }}>Complete a run to appear here</p>
          </div>
        ) : (
          <div className="space-y-2">
            {leaderboard.map((entry, i) => {
              const medals = ['🥇', '🥈', '🥉'];
              const colors = ['#ffd700', '#c0c0c0', '#cd7f32'];
              return (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl"
                  style={{
                    background: i < 3 ? `${colors[i]}11` : 'rgba(255,255,255,0.03)',
                    border: i < 3 ? `1px solid ${colors[i]}33` : '1px solid rgba(255,255,255,0.05)',
                  }}>
                  <div className="w-8 text-center">
                    {i < 3 ? (
                      <span className="text-lg">{medals[i]}</span>
                    ) : (
                      <span className="text-sm font-bold" style={{ color: '#556677' }}>#{i + 1}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold" style={{ color: i < 3 ? colors[i] : '#aabbcc' }}>
                      {entry.name || 'Runner-77'}
                    </p>
                    <p className="text-[10px]" style={{ color: '#556677' }}>{Math.floor(entry.distance)}m</p>
                  </div>
                  <p className="text-sm font-bold" style={{ color: COLORS.neonCyan }}>
                    {Math.floor(entry.score).toLocaleString()}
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