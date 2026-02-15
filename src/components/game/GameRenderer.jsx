import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS, LANES, PLAYER, SKINS } from './GameConstants';

// Neon glow helper
function neonGlow(ctx, color, blur = 10) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
}
function clearGlow(ctx) {
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
}

// Draw parallax background
export function drawBackground(ctx, scrollX, speed) {
  // Sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  grad.addColorStop(0, COLORS.bgGradient1);
  grad.addColorStop(1, COLORS.bgGradient2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Stars
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 40; i++) {
    const sx = ((i * 97 + scrollX * 0.1) % CANVAS_WIDTH + CANVAS_WIDTH) % CANVAS_WIDTH;
    const sy = (i * 73) % (CANVAS_HEIGHT * 0.4);
    const sz = 0.5 + (i % 3) * 0.5;
    ctx.globalAlpha = 0.3 + Math.sin(Date.now() / 500 + i) * 0.2;
    ctx.fillRect(sx, sy, sz, sz);
  }
  ctx.globalAlpha = 1;

  // Far buildings (parallax layer 1)
  ctx.fillStyle = '#0a0a20';
  for (let i = 0; i < 12; i++) {
    const bx = ((i * 80 - scrollX * 0.15) % (CANVAS_WIDTH + 160)) - 80;
    const bh = 80 + (i * 37) % 120;
    ctx.fillRect(bx, CANVAS_HEIGHT - 120 - bh, 50, bh);
    // Windows
    ctx.fillStyle = '#1a1a4a';
    for (let wy = 0; wy < bh - 20; wy += 15) {
      for (let wx = 5; wx < 45; wx += 12) {
        if (Math.random() > 0.3 || (i + wy + wx) % 3 === 0) {
          ctx.fillRect(bx + wx, CANVAS_HEIGHT - 120 - bh + wy + 5, 6, 8);
        }
      }
    }
    ctx.fillStyle = '#0a0a20';
  }

  // Mid buildings (parallax layer 2)
  ctx.fillStyle = COLORS.building;
  for (let i = 0; i < 8; i++) {
    const bx = ((i * 110 - scrollX * 0.3) % (CANVAS_WIDTH + 220)) - 110;
    const bh = 60 + (i * 53) % 100;
    ctx.fillRect(bx, CANVAS_HEIGHT - 120 - bh, 70, bh);
    
    // Neon signs
    if (i % 2 === 0) {
      neonGlow(ctx, i % 4 === 0 ? COLORS.neonMagenta : COLORS.neonCyan, 8);
      ctx.fillStyle = i % 4 === 0 ? COLORS.neonMagenta : COLORS.neonCyan;
      ctx.fillRect(bx + 10, CANVAS_HEIGHT - 120 - bh + 15, 50, 3);
      clearGlow(ctx);
    }
    ctx.fillStyle = COLORS.building;
  }

  // Ground platform
  const groundGrad = ctx.createLinearGradient(0, CANVAS_HEIGHT - 120, 0, CANVAS_HEIGHT);
  groundGrad.addColorStop(0, '#1a1a4a');
  groundGrad.addColorStop(1, COLORS.ground);
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, CANVAS_HEIGHT - 120, CANVAS_WIDTH, 120);

  // Ground line glow
  neonGlow(ctx, COLORS.neonCyan, 6);
  ctx.strokeStyle = COLORS.neonCyan;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, CANVAS_HEIGHT - 120);
  ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT - 120);
  ctx.stroke();
  clearGlow(ctx);

  // Lane markers
  ctx.globalAlpha = 0.15;
  ctx.strokeStyle = COLORS.neonCyan;
  ctx.lineWidth = 1;
  ctx.setLineDash([8, 12]);
  LANES.forEach(lx => {
    ctx.beginPath();
    ctx.moveTo(lx, CANVAS_HEIGHT - 115);
    ctx.lineTo(lx, CANVAS_HEIGHT);
    ctx.stroke();
  });
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // Ground grid lines scrolling
  ctx.globalAlpha = 0.1;
  ctx.strokeStyle = COLORS.neonCyan;
  for (let i = 0; i < 15; i++) {
    const gy = CANVAS_HEIGHT - 115 + ((i * 10 + scrollX * 0.5) % 115);
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(CANVAS_WIDTH, gy);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Draw the player character
export function drawPlayer(ctx, player, skinId, frame) {
  const skin = SKINS.find(s => s.id === skinId) || SKINS[0];
  const { x, y, width, height, isSliding, isJumping } = player;
  const drawH = isSliding ? PLAYER.slideHeight : height;
  const drawY = isSliding ? y + (height - PLAYER.slideHeight) : y;

  ctx.save();

  // Trail particles
  if (player.speed > 5) {
    ctx.globalAlpha = 0.3;
    neonGlow(ctx, skin.trail, 12);
    ctx.fillStyle = skin.trail;
    for (let i = 0; i < 3; i++) {
      const tx = x - 10 - i * 8 + Math.random() * 4;
      const ty = drawY + drawH / 2 + (Math.random() - 0.5) * drawH * 0.6;
      ctx.fillRect(tx, ty, 4 - i, 2);
    }
    clearGlow(ctx);
    ctx.globalAlpha = 1;
  }

  // Body
  neonGlow(ctx, skin.color, 15);
  
  if (skin.rainbow) {
    const hue = (Date.now() / 10) % 360;
    ctx.fillStyle = `hsl(${hue}, 100%, 60%)`;
  } else {
    ctx.fillStyle = skin.color;
  }

  // Main body shape
  const bodyX = x - width / 2;
  ctx.beginPath();
  ctx.roundRect(bodyX + 4, drawY + 2, width - 8, drawH - 4, 4);
  ctx.fill();

  // Visor / head
  if (!isSliding) {
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.9;
    ctx.fillRect(bodyX + 10, drawY + 6, width - 20, 8);
    ctx.globalAlpha = 1;

    // Eye glow
    neonGlow(ctx, skin.trail, 8);
    ctx.fillStyle = skin.trail;
    ctx.fillRect(bodyX + 12, drawY + 8, 5, 4);
    ctx.fillRect(bodyX + width - 17, drawY + 8, 5, 4);
    clearGlow(ctx);
  }

  // Legs animation
  if (!isSliding && !isJumping) {
    const legOffset = Math.sin(frame * 0.3) * 6;
    ctx.fillStyle = skin.color;
    neonGlow(ctx, skin.color, 6);
    ctx.fillRect(bodyX + 8, drawY + drawH - 4, 6, 6 + legOffset);
    ctx.fillRect(bodyX + width - 14, drawY + drawH - 4, 6, 6 - legOffset);
    clearGlow(ctx);
  }

  // Shield bubble
  if (player.shielded) {
    ctx.globalAlpha = 0.2 + Math.sin(frame * 0.1) * 0.1;
    neonGlow(ctx, '#00ffff', 20);
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, drawY + drawH / 2, width * 0.8, 0, Math.PI * 2);
    ctx.stroke();
    clearGlow(ctx);
    ctx.globalAlpha = 1;
  }

  // Jetpack effect
  if (player.jetpacking) {
    neonGlow(ctx, COLORS.neonOrange, 15);
    ctx.fillStyle = COLORS.neonOrange;
    const flameH = 10 + Math.random() * 15;
    ctx.fillRect(bodyX + 6, drawY + drawH, 8, flameH);
    ctx.fillRect(bodyX + width - 14, drawY + drawH, 8, flameH);
    clearGlow(ctx);
  }

  ctx.restore();
}

// Draw crystal
export function drawCrystal(ctx, crystal, frame) {
  const { x, y, collected } = crystal;
  if (collected) return;
  
  const bob = Math.sin(frame * 0.08 + x) * 3;
  const cy = y + bob;
  
  neonGlow(ctx, COLORS.crystal, 12);
  ctx.fillStyle = COLORS.crystal;
  
  // Diamond shape
  ctx.beginPath();
  ctx.moveTo(x, cy - 10);
  ctx.lineTo(x + 8, cy);
  ctx.lineTo(x, cy + 10);
  ctx.lineTo(x - 8, cy);
  ctx.closePath();
  ctx.fill();
  
  // Inner shine
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  ctx.moveTo(x, cy - 5);
  ctx.lineTo(x + 3, cy);
  ctx.lineTo(x, cy + 5);
  ctx.lineTo(x - 3, cy);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  clearGlow(ctx);
}

// Draw obstacle
export function drawObstacle(ctx, obstacle, frame) {
  const { x, y, type, width, height } = obstacle;
  
  if (type === 'barrier') {
    // Holographic barrier
    neonGlow(ctx, COLORS.obstacle, 10);
    ctx.fillStyle = COLORS.obstacle;
    ctx.globalAlpha = 0.7 + Math.sin(frame * 0.15) * 0.2;
    ctx.fillRect(x - width / 2, y, width, height);
    
    // Scan lines
    ctx.fillStyle = '#ff4488';
    for (let i = 0; i < height; i += 6) {
      ctx.fillRect(x - width / 2, y + i, width, 1);
    }
    ctx.globalAlpha = 1;
    clearGlow(ctx);
    
    // Warning stripes
    ctx.fillStyle = COLORS.neonYellow;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(x - width / 2, y, width, 3);
    ctx.fillRect(x - width / 2, y + height - 3, width, 3);
    ctx.globalAlpha = 1;
  } else if (type === 'low') {
    // Low obstacle (slide under)
    neonGlow(ctx, COLORS.neonMagenta, 8);
    ctx.fillStyle = COLORS.neonMagenta;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(x - width / 2, y, width, height);
    
    // Laser lines
    ctx.strokeStyle = '#ff66cc';
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 8) {
      ctx.beginPath();
      ctx.moveTo(x - width / 2 + i, y);
      ctx.lineTo(x - width / 2 + i, y + height);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    clearGlow(ctx);
  } else if (type === 'bot') {
    // Patrol bot
    const bob = Math.sin(frame * 0.1 + x) * 4;
    neonGlow(ctx, COLORS.obstacle, 12);
    ctx.fillStyle = '#440022';
    ctx.beginPath();
    ctx.arc(x, y + height / 2 + bob, width / 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye
    ctx.fillStyle = COLORS.obstacle;
    ctx.beginPath();
    ctx.arc(x, y + height / 2 + bob, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // Scan beam
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = COLORS.obstacle;
    ctx.beginPath();
    ctx.moveTo(x - 3, y + height / 2 + bob);
    ctx.lineTo(x - 20, y + height + 30);
    ctx.lineTo(x + 20, y + height + 30);
    ctx.lineTo(x + 3, y + height / 2 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    clearGlow(ctx);
  }
}

// Draw power-up
export function drawPowerUp(ctx, powerUp, frame) {
  if (powerUp.collected) return;
  const { x, y, type } = powerUp;
  const bob = Math.sin(frame * 0.1) * 4;
  const cy = y + bob;
  const colors = { jetpack: COLORS.neonOrange, shield: COLORS.neonCyan, magnet: COLORS.neonMagenta };
  const color = colors[type] || COLORS.neonGreen;
  
  // Outer glow
  neonGlow(ctx, color, 20);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.arc(x, cy, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  
  // Inner icon
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, cy, 12, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const icons = { jetpack: '🚀', shield: '🛡', magnet: '🧲' };
  ctx.fillText(icons[type] || '⚡', x, cy);
  clearGlow(ctx);
}

// Draw particles
export function drawParticles(ctx, particles) {
  particles.forEach(p => {
    ctx.globalAlpha = p.life;
    neonGlow(ctx, p.color, 6);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    clearGlow(ctx);
  });
  ctx.globalAlpha = 1;
}

// Draw HUD
export function drawHUD(ctx, state) {
  const { score, distance, lives, crystalsCollected, playerName, paused, powerUpActive, powerUpTimer } = state;
  
  // Score
  neonGlow(ctx, COLORS.neonCyan, 8);
  ctx.fillStyle = COLORS.neonCyan;
  ctx.font = 'bold 24px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(Math.floor(score).toLocaleString(), CANVAS_WIDTH / 2, 35);
  clearGlow(ctx);
  
  // Distance
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '12px monospace';
  ctx.fillText(`${Math.floor(distance)}m`, CANVAS_WIDTH / 2, 52);
  
  // Lives
  ctx.textAlign = 'left';
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < lives ? '#ff0066' : '#333344';
    ctx.font = '18px sans-serif';
    ctx.fillText('♥', 15 + i * 24, 32);
  }
  
  // Crystals collected this run
  neonGlow(ctx, COLORS.crystal, 4);
  ctx.fillStyle = COLORS.crystal;
  ctx.font = '14px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`💎 ${crystalsCollected}`, 15, 55);
  clearGlow(ctx);
  
  // Player name
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '10px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(playerName, 15, CANVAS_HEIGHT - 15);
  
  // Power-up timer
  if (powerUpActive) {
    const barWidth = 100;
    const barX = CANVAS_WIDTH / 2 - barWidth / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(barX, 62, barWidth, 6);
    const colors = { jetpack: COLORS.neonOrange, shield: COLORS.neonCyan, magnet: COLORS.neonMagenta };
    ctx.fillStyle = colors[powerUpActive] || COLORS.neonGreen;
    ctx.fillRect(barX, 62, barWidth * powerUpTimer, 6);
  }
  
  // Pause button
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.textAlign = 'right';
  ctx.font = '20px monospace';
  ctx.fillText('⏸', CANVAS_WIDTH - 15, 34);
}