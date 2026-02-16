import React, { useEffect, useRef } from 'react';
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from './GameConstants';

export default function MainMenu({ save, onPlay, onShop, onProfile, onLeaderboard, onDailyMissions, onSettings }) {
  const canvasRef = useRef(null);
  const frameRef = useRef(0);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function draw() {
      frameRef.current++;
      const f = frameRef.current;
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Animated background
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
      grad.addColorStop(0, '#050520');
      grad.addColorStop(0.5, '#0a0a3a');
      grad.addColorStop(1, '#150a30');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Animated particles
      ctx.fillStyle = COLORS.neonCyan;
      for (let i = 0; i < 30; i++) {
        const px = (i * 47 + f * 0.3) % CANVAS_WIDTH;
        const py = (i * 31 + Math.sin(f * 0.02 + i) * 30) % CANVAS_HEIGHT;
        ctx.globalAlpha = 0.2 + Math.sin(f * 0.03 + i) * 0.15;
        ctx.fillRect(px, py, 2, 2);
      }
      ctx.globalAlpha = 1;

      // Buildings silhouette
      ctx.fillStyle = '#0a0a1a';
      for (let i = 0; i < 10; i++) {
        const bx = i * 45;
        const bh = 80 + (i * 37) % 100;
        ctx.fillRect(bx, CANVAS_HEIGHT - bh, 35, bh);
      }

      // Ground glow
      ctx.shadowColor = COLORS.neonCyan;
      ctx.shadowBlur = 10;
      ctx.strokeStyle = COLORS.neonCyan;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, CANVAS_HEIGHT - 2);
      ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT - 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      animRef.current = requestAnimationFrame(draw);
    }
    draw();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center" style={{ background: '#050520' }}>
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="absolute inset-0 w-full h-full"
        style={{ objectFit: 'cover' }}
      />
      <div className="relative z-10 flex flex-col items-center gap-3 px-6 w-full max-w-xs">
        {/* Title */}
        <div className="text-center mb-2">
          <h1 className="text-3xl font-black tracking-wider" style={{ color: COLORS.neonCyan, textShadow: `0 0 20px ${COLORS.neonCyan}, 0 0 40px ${COLORS.neonCyan}44` }}>
            CYBER SPRINT
          </h1>
          <p className="text-xs tracking-[0.3em] mt-1" style={{ color: COLORS.neonMagenta, textShadow: `0 0 10px ${COLORS.neonMagenta}` }}>
            NEON ESCAPE
          </p>
        </div>

        {/* Crystal balance */}
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full mb-1"
          style={{ background: 'rgba(0,240,255,0.1)', border: '1px solid rgba(0,240,255,0.3)' }}>
          <span className="text-lg">💎</span>
          <span className="font-bold text-sm" style={{ color: COLORS.neonCyan }}>{save.crystals.toLocaleString()}</span>
        </div>

        {/* Run button */}
        <button onClick={onPlay}
          className="w-full py-4 rounded-xl font-black text-xl tracking-widest transition-all active:scale-95"
          style={{
            background: `linear-gradient(135deg, ${COLORS.neonCyan}, ${COLORS.neonMagenta})`,
            color: '#fff',
            textShadow: '0 2px 4px rgba(0,0,0,0.5)',
            boxShadow: `0 0 30px ${COLORS.neonCyan}44, 0 4px 15px rgba(0,0,0,0.3)`,
          }}>
          ▶ RUN
        </button>

        {/* Menu grid */}
        <div className="grid grid-cols-2 gap-2 w-full mt-1">
          {[
            { label: '🛒 Shop', action: onShop },
            { label: '👤 Profile', action: onProfile },
            { label: '🏆 Ranks', action: onLeaderboard },
            { label: '📋 Missions', action: onDailyMissions },
          ].map((btn, i) => (
            <button key={i} onClick={btn.action}
              className="py-2.5 rounded-lg font-semibold text-xs transition-all active:scale-95"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#aabbcc',
              }}>
              {btn.label}
            </button>
          ))}
        </div>

        {/* Settings */}
        <button onClick={onSettings}
          className="mt-1 text-xs transition-all active:scale-95"
          style={{ color: '#556677' }}>
          ⚙ Settings
        </button>

        {/* Support Button */}
        <a href="https://buymeacoffee.com/dashgames99" target="_blank" rel="noopener noreferrer"
          className="mt-2 px-6 py-2 rounded-lg font-semibold text-xs transition-all active:scale-95"
          style={{
            background: 'linear-gradient(135deg, #ffdd00, #ff6600)',
            color: '#000',
            boxShadow: '0 0 15px rgba(255,221,0,0.3)',
          }}>
          ☕ Support Dev
        </a>

        {/* Runner name */}
        <p className="text-xs mt-1" style={{ color: '#334455' }}>
          {save.playerName} • Best: {Math.floor(save.bestDistance)}m
        </p>
      </div>
    </div>
  );
}