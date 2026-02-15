import { CANVAS_WIDTH, CANVAS_HEIGHT, LANES, PLAYER, GAME } from './GameConstants';
import { drawBackground, drawPlayer, drawCrystal, drawObstacle, drawPowerUp, drawParticles, drawHUD } from './GameRenderer';
import { playCrystal, playJump, playHit, playPowerUp, playDeath, startMusic, stopMusic, updateMusicSpeed, vibrate } from './AudioSystem';

export function createGameState(save) {
  const jumpBoost = (save.upgrades?.jump || 0) * 0.08;
  const slideBoost = (save.upgrades?.slide || 0) * 0.15;
  const magnetBoost = (save.upgrades?.magnet || 0) * 15;
  const shieldBoost = (save.upgrades?.shield || 0) * 0.5;
  const speedBoost = (save.upgrades?.startspeed || 0) * 0.3;

  return {
    player: {
      x: LANES[1],
      y: PLAYER.groundY - PLAYER.height,
      width: PLAYER.width,
      height: PLAYER.height,
      targetLane: 1,
      currentLane: 1,
      vy: 0,
      isJumping: false,
      isSliding: false,
      slideTimer: 0,
      slideDuration: 30 + slideBoost * 30,
      shielded: false,
      shieldTimer: 0,
      shieldDuration: 180 + shieldBoost * 180,
      jetpacking: false,
      jetpackTimer: 0,
      magnetRange: 50 + magnetBoost,
      speed: GAME.baseSpeed + speedBoost,
    },
    jumpForce: PLAYER.jumpForce * (1 + jumpBoost),
    obstacles: [],
    crystals: [],
    powerUps: [],
    particles: [],
    score: 0,
    distance: 0,
    crystalsCollected: 0,
    lives: 3,
    speed: GAME.baseSpeed + speedBoost,
    scrollX: 0,
    frame: 0,
    obstacleTimer: 0,
    crystalTimer: 0,
    gameOver: false,
    paused: false,
    invincibleTimer: 0,
    shakeX: 0,
    shakeY: 0,
    slowMo: false,
    slowMoTimer: 0,
    powerUpActive: null,
    powerUpTimer: 0,
    // Run stats
    runPowerups: 0,
    runLaneSwitches: 0,
    noDamage: true,
    usedShield: false,
  };
}

function spawnObstacle(state) {
  const lane = Math.floor(Math.random() * 3);
  const types = ['barrier', 'low', 'bot'];
  const weights = state.speed < 7 ? [0.5, 0.3, 0.2] : [0.35, 0.35, 0.3];
  let r = Math.random();
  let type = types[0];
  let cumulative = 0;
  for (let i = 0; i < weights.length; i++) {
    cumulative += weights[i];
    if (r < cumulative) { type = types[i]; break; }
  }

  const x = LANES[lane];
  let y, w, h;
  if (type === 'barrier') {
    w = 40;
    h = 50;
    y = PLAYER.groundY - h;
  } else if (type === 'low') {
    w = 50;
    h = 25;
    y = PLAYER.groundY - PLAYER.height + 5;
  } else {
    w = 30;
    h = 30;
    y = PLAYER.groundY - PLAYER.height - 20 + Math.random() * 10;
  }

  // Avoid spawning too close to existing obstacles in same lane
  const tooClose = state.obstacles.some(o => {
    const oLane = LANES.indexOf(o.x);
    return oLane === lane && o.y > -50;
  });
  if (tooClose && Math.random() > 0.3) return;

  state.obstacles.push({ x, y: -h, targetY: y, type, width: w, height: h, lane, entering: true });
}

function spawnCrystals(state) {
  const lane = Math.floor(Math.random() * 3);
  const count = 2 + Math.floor(Math.random() * 4);
  for (let i = 0; i < count; i++) {
    state.crystals.push({
      x: LANES[lane],
      y: -30 - i * 30,
      collected: false,
      lane,
    });
  }
}

function spawnPowerUp(state) {
  const lane = Math.floor(Math.random() * 3);
  const types = ['jetpack', 'shield', 'magnet'];
  const type = types[Math.floor(Math.random() * types.length)];
  state.powerUps.push({
    x: LANES[lane],
    y: -30,
    type,
    collected: false,
    lane,
  });
}

function addParticles(state, x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      life: 1,
      decay: 0.02 + Math.random() * 0.03,
      size: 2 + Math.random() * 4,
      color,
    });
  }
}

function checkCollision(player, obj) {
  const pw = player.width * 0.5;
  const isSliding = player.isSliding;
  const py = isSliding ? player.y + (player.height - PLAYER.slideHeight) : player.y;
  const ph = isSliding ? PLAYER.slideHeight : player.height;
  
  const ox = obj.x - obj.width / 2;
  const px = player.x - pw / 2;
  
  return (
    px < ox + obj.width &&
    px + pw > ox &&
    py < obj.y + obj.height &&
    py + ph > obj.y
  );
}

export function updateGame(state, soundEnabled) {
  if (state.gameOver || state.paused) return state;

  const dt = state.slowMo ? 0.4 : 1;
  state.frame++;

  if (state.slowMo) {
    state.slowMoTimer--;
    if (state.slowMoTimer <= 0) state.slowMo = false;
  }

  // Speed increase
  state.speed = Math.min(GAME.maxSpeed, state.speed + GAME.speedIncrement * dt);
  state.player.speed = state.speed;
  state.scrollX += state.speed * dt;
  state.distance += state.speed * 0.1 * dt;
  state.score += state.speed * 0.5 * dt;

  // Player lane movement
  const targetX = LANES[state.player.targetLane];
  state.player.x += (targetX - state.player.x) * PLAYER.laneTransitionSpeed;

  // Jumping
  if (state.player.isJumping) {
    state.player.vy += PLAYER.gravity * dt;
    state.player.y += state.player.vy * dt;
    if (state.player.y >= PLAYER.groundY - PLAYER.height) {
      state.player.y = PLAYER.groundY - PLAYER.height;
      state.player.vy = 0;
      state.player.isJumping = false;
    }
  }

  // Jetpack
  if (state.player.jetpacking) {
    state.player.jetpackTimer -= dt;
    state.player.y = PLAYER.groundY - PLAYER.height - 80;
    state.player.isJumping = false;
    state.player.vy = 0;
    if (state.player.jetpackTimer <= 0) {
      state.player.jetpacking = false;
      state.player.isJumping = true;
      state.player.vy = 2;
    }
  }

  // Sliding
  if (state.player.isSliding) {
    state.player.slideTimer -= dt;
    if (state.player.slideTimer <= 0) {
      state.player.isSliding = false;
    }
  }

  // Shield timer
  if (state.player.shielded) {
    state.player.shieldTimer -= dt;
    if (state.player.shieldTimer <= 0) {
      state.player.shielded = false;
    }
  }

  // Invincibility
  if (state.invincibleTimer > 0) state.invincibleTimer -= dt;

  // Power-up active timer
  if (state.powerUpActive) {
    state.powerUpTimer -= 0.005 * dt;
    if (state.powerUpTimer <= 0) {
      state.powerUpActive = null;
    }
  }

  // Spawn obstacles
  state.obstacleTimer += dt;
  if (state.obstacleTimer >= GAME.obstacleInterval / (state.speed * 0.6)) {
    spawnObstacle(state);
    state.obstacleTimer = 0;
  }

  // Spawn crystals
  state.crystalTimer += dt;
  if (state.crystalTimer >= GAME.crystalInterval / (state.speed * 0.4)) {
    spawnCrystals(state);
    state.crystalTimer = 0;
  }

  // Spawn power-ups
  if (Math.random() < GAME.powerUpChance * dt * 0.05) {
    spawnPowerUp(state);
  }

  // Move obstacles
  state.obstacles.forEach(o => {
    if (o.entering) {
      o.y += state.speed * 1.5 * dt;
      if (o.y >= o.targetY) {
        o.y = o.targetY;
        o.entering = false;
      }
    }
    o.y += state.speed * dt;
  });
  state.obstacles = state.obstacles.filter(o => o.y < CANVAS_HEIGHT + 50);

  // Move crystals
  state.crystals.forEach(c => { c.y += state.speed * dt; });
  state.crystals = state.crystals.filter(c => c.y < CANVAS_HEIGHT + 50 && !c.collected);

  // Move power-ups
  state.powerUps.forEach(p => { p.y += state.speed * dt; });
  state.powerUps = state.powerUps.filter(p => p.y < CANVAS_HEIGHT + 50 && !p.collected);

  // Crystal magnet
  const magnetRange = state.player.magnetRange + (state.powerUpActive === 'magnet' ? 80 : 0);
  state.crystals.forEach(c => {
    if (c.collected) return;
    const dx = state.player.x - c.x;
    const dy = (state.player.y + state.player.height / 2) - c.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < magnetRange) {
      c.x += dx * 0.15;
      c.y += dy * 0.15;
    }
  });

  // Crystal collection
  state.crystals.forEach(c => {
    if (c.collected) return;
    const dx = Math.abs(state.player.x - c.x);
    const dy = Math.abs((state.player.y + state.player.height / 2) - c.y);
    if (dx < 25 && dy < 25) {
      c.collected = true;
      state.crystalsCollected++;
      state.score += 10;
      addParticles(state, c.x, c.y, '#00f0ff', 6);
      if (soundEnabled) playCrystal();
    }
  });

  // Power-up collection
  state.powerUps.forEach(p => {
    if (p.collected) return;
    const dx = Math.abs(state.player.x - p.x);
    const dy = Math.abs((state.player.y + state.player.height / 2) - p.y);
    if (dx < 25 && dy < 30) {
      p.collected = true;
      state.runPowerups++;
      addParticles(state, p.x, p.y, '#ffffff', 12);
      if (soundEnabled) playPowerUp();
      vibrate(50);
      if (p.type === 'jetpack') {
        state.player.jetpacking = true;
        state.player.jetpackTimer = 120;
        state.powerUpActive = 'jetpack';
        state.powerUpTimer = 1;
      } else if (p.type === 'shield') {
        state.player.shielded = true;
        state.player.shieldTimer = state.player.shieldDuration;
        state.usedShield = true;
        state.powerUpActive = 'shield';
        state.powerUpTimer = 1;
      } else if (p.type === 'magnet') {
        state.powerUpActive = 'magnet';
        state.powerUpTimer = 1;
      }
    }
  });

  // Obstacle collision
  if (state.invincibleTimer <= 0 && !state.player.jetpacking) {
    state.obstacles.forEach(o => {
      if (o.entering) return;
      if (checkCollision(state.player, o)) {
        if (state.player.shielded) {
          state.player.shielded = false;
          addParticles(state, state.player.x, state.player.y, '#00ffff', 15);
          if (soundEnabled) playHit();
          vibrate(30);
          state.invincibleTimer = 30;
        } else {
          state.lives--;
          state.noDamage = false;
          addParticles(state, state.player.x, state.player.y, '#ff0044', 20);
          state.shakeX = (Math.random() - 0.5) * 10;
          state.shakeY = (Math.random() - 0.5) * 10;
          if (soundEnabled) playHit();
          vibrate(100);
          
          if (state.lives <= 0) {
            state.gameOver = true;
            state.slowMo = true;
            state.slowMoTimer = 30;
            if (soundEnabled) playDeath();
            vibrate(200);
          } else {
            state.invincibleTimer = 90;
          }
        }
      }
    });
  }

  // Screen shake decay
  state.shakeX *= 0.8;
  state.shakeY *= 0.8;

  // Update particles
  state.particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;
    p.vy += 0.1;
  });
  state.particles = state.particles.filter(p => p.life > 0);

  // Music speed
  if (soundEnabled) updateMusicSpeed(state.speed / GAME.baseSpeed);

  return state;
}

export function renderGame(ctx, state, skinId) {
  ctx.save();
  ctx.translate(state.shakeX, state.shakeY);

  drawBackground(ctx, state.scrollX, state.speed);
  
  state.crystals.forEach(c => drawCrystal(ctx, c, state.frame));
  state.powerUps.forEach(p => drawPowerUp(ctx, p, state.frame));
  state.obstacles.forEach(o => drawObstacle(ctx, o, state.frame));

  // Player flash when invincible
  if (state.invincibleTimer > 0 && Math.floor(state.frame / 4) % 2 === 0) {
    ctx.globalAlpha = 0.5;
  }
  drawPlayer(ctx, state.player, skinId, state.frame);
  ctx.globalAlpha = 1;

  drawParticles(ctx, state.particles);

  drawHUD(ctx, {
    score: state.score,
    distance: state.distance,
    lives: state.lives,
    crystalsCollected: state.crystalsCollected,
    playerName: state.playerName || 'Runner-77',
    powerUpActive: state.powerUpActive,
    powerUpTimer: state.powerUpTimer,
  });

  ctx.restore();
}

export function handleInput(state, action, soundEnabled) {
  if (state.gameOver) return;
  
  if (action === 'jump' && !state.player.isJumping && !state.player.jetpacking) {
    state.player.isJumping = true;
    state.player.vy = state.jumpForce;
    state.player.isSliding = false;
    if (soundEnabled) playJump();
    vibrate(15);
  } else if (action === 'slide' && !state.player.isJumping && !state.player.jetpacking) {
    state.player.isSliding = true;
    state.player.slideTimer = state.player.slideDuration;
    if (soundEnabled) playJump();
    vibrate(15);
  } else if (action === 'left') {
    if (state.player.targetLane > 0) {
      state.player.targetLane--;
      state.runLaneSwitches++;
      vibrate(10);
    }
  } else if (action === 'right') {
    if (state.player.targetLane < 2) {
      state.player.targetLane++;
      state.runLaneSwitches++;
      vibrate(10);
    }
  }
}