import React, { useRef, useEffect, useCallback } from 'react';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './GameConstants';
import { createGameState, updateGame, renderGame, handleInput } from './GameEngine';
import { stopMusic } from './AudioSystem';

export default function GameCanvas({ save, skinId, onGameOver, soundEnabled, musicEnabled, platformPaused }) {
  const canvasRef = useRef(null);
  const stateRef = useRef(null);
  const animRef = useRef(null);
  const touchRef = useRef({ startX: 0, startY: 0, startTime: 0 });
  const mouseRef = useRef({ startX: 0, startY: 0, startTime: 0, active: false });
  const platformPausedRef = useRef(platformPaused);

  const gameOverCalled = useRef(false);

  useEffect(() => { platformPausedRef.current = platformPaused; }, [platformPaused]);

  useEffect(() => {
    stateRef.current = createGameState(save);
    stateRef.current.playerName = save.playerName;
    gameOverCalled.current = false;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function loop() {
      const state = stateRef.current;
      if (!state) return;

      // Platform pause (ytgame onPause) MUST stop all execution — do not
      // advance simulation or render while paused.
      if (platformPausedRef.current) {
        animRef.current = requestAnimationFrame(loop);
        return;
      }

      updateGame(state, soundEnabled);
      renderGame(ctx, state, skinId);

      if (state.gameOver && !gameOverCalled.current) {
        gameOverCalled.current = true;
        stopMusic();
        setTimeout(() => {
          onGameOver({
            score: state.score,
            distance: state.distance,
            crystals: state.crystalsCollected,
            lives: state.lives,
            noDamage: state.noDamage,
            usedShield: state.usedShield,
            runPowerups: state.runPowerups,
            runLaneSwitches: state.runLaneSwitches,
          });
        }, 600);
      }

      animRef.current = requestAnimationFrame(loop);
    }

    animRef.current = requestAnimationFrame(loop);

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      stopMusic();
    };
  }, [save, skinId, soundEnabled, musicEnabled]);

  const resolveGesture = useCallback((clientX, clientY, startX, startY, startTime) => {
    const state = stateRef.current;
    if (!state || state.gameOver || platformPausedRef.current) return;

    const dx = clientX - startX;
    const dy = clientY - startY;
    const dt = Date.now() - startTime;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const minSwipe = 30;

    // Check for pause tap (top-right corner)
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const tapX = (clientX - rect.left) / rect.width;
      const tapY = (clientY - rect.top) / rect.height;
      if (tapX > 0.85 && tapY < 0.08 && absDx < 15 && absDy < 15) {
        state.paused = !state.paused;
        return;
      }
    }

    if (state.paused) {
      state.paused = false;
      return;
    }

    if (absDx < minSwipe && absDy < minSwipe && dt < 300) {
      // Tap = jump
      handleInput(state, 'jump', soundEnabled);
    } else if (absDy > absDx) {
      if (dy < -minSwipe) handleInput(state, 'jump', soundEnabled);
      else if (dy > minSwipe) handleInput(state, 'slide', soundEnabled);
    } else {
      if (dx < -minSwipe) handleInput(state, 'left', soundEnabled);
      else if (dx > minSwipe) handleInput(state, 'right', soundEnabled);
    }
  }, [soundEnabled]);

  const handleTouchStart = useCallback((e) => {
    e.preventDefault();
    const touch = e.touches[0];
    touchRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
    };
  }, []);

  const handleTouchEnd = useCallback((e) => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    resolveGesture(touch.clientX, touch.clientY, touchRef.current.startX, touchRef.current.startY, touchRef.current.startTime);
  }, [resolveGesture]);

  // Mouse support (required alongside touch for desktop web).
  const handleMouseDown = useCallback((e) => {
    mouseRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startTime: Date.now(),
      active: true,
    };
  }, []);

  const handleMouseUp = useCallback((e) => {
    if (!mouseRef.current.active) return;
    mouseRef.current.active = false;
    resolveGesture(e.clientX, e.clientY, mouseRef.current.startX, mouseRef.current.startY, mouseRef.current.startTime);
  }, [resolveGesture]);

  // Keyboard support
  useEffect(() => {
    function handleKey(e) {
      const state = stateRef.current;
      if (!state || state.gameOver || platformPausedRef.current) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === ' ') {
        e.preventDefault();
        handleInput(state, 'jump', soundEnabled);
      }
      if (e.key === 'ArrowDown' || e.key === 's') handleInput(state, 'slide', soundEnabled);
      if (e.key === 'ArrowLeft' || e.key === 'a') handleInput(state, 'left', soundEnabled);
      if (e.key === 'ArrowRight' || e.key === 'd') handleInput(state, 'right', soundEnabled);
      if (e.key === 'Escape' || e.key === 'p') {
        // MUST NOT preventDefault() on Escape.
        state.paused = !state.paused;
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [soundEnabled]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      className="w-full h-full"
      style={{
        touchAction: 'none',
        objectFit: 'contain',
        maxWidth: '100%',
        maxHeight: '100%',
      }}
    />
  );
}