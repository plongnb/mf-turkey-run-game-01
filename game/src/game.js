import { ESCAPE_GOAL_DIST, GROUND_Y, PHYSICS, STAGES, WIDTH } from './config.js';
import { createAutumnLeaves, createSeededRng, FarmerAI, ParticleSystem, TurkeyPlayer } from './entities.js';

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class TurkeyEscapeGame {
  constructor(renderer, input, sound, statusEl) {
    this.renderer = renderer;
    this.input = input;
    this.sound = sound;
    this.statusEl = statusEl;

    this.rng = createSeededRng(20261128);
    this.player = new TurkeyPlayer();
    this.farmer = new FarmerAI();
    this.particles = new ParticleSystem();
    this.leaves = createAutumnLeaves(this.rng, 24);

    this.mode = 'title'; // title | playing | caught | escaped
    this.stageIndex = 0;
    this.distance = 0;
    this.score = 0;
    this.bestScore = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.scrollX = 0;
    this.time = 0;
    this.shakeTimer = 0;
    this.endReason = '';

    this.knives = [];
    this.ovens = [];
    this.props = [];
    this.pickups = [];

    this.knifeTimer = 1.6;
    this.ovenTimer = 3.2;
    this.propTimer = 2.4;
    this.pickupTimer = 1.1;

    this.lastFrameTime = 0;
    this.rafId = null;
  }

  announce(msg) {
    if (this.statusEl) this.statusEl.textContent = msg;
  }

  startNewRun(seed = 20261128) {
    this.rng = createSeededRng(seed);
    this.player.reset();
    this.farmer.reset();
    this.particles.clear();
    this.leaves = createAutumnLeaves(this.rng, 24);

    this.mode = 'playing';
    this.stageIndex = 0;
    this.distance = 0;
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.scrollX = 0;
    this.shakeTimer = 0;
    this.endReason = '';

    this.knives = [];
    this.ovens = [];
    this.props = [
      { kind: 'hay', x: 760 },
      { kind: 'flour', x: 1120 },
    ];
    this.pickups = [
      { kind: 'acorn', x: 610, y: GROUND_Y - 90 },
      { kind: 'acorn', x: 670, y: GROUND_Y - 125 },
      { kind: 'cranberry', x: 960, y: GROUND_Y - 110 },
    ];

    this.knifeTimer = 1.6;
    this.ovenTimer = 3.6;
    this.propTimer = 3.2;
    this.pickupTimer = 1.2;

    this.farmer.shout('GET BACK HERE!', 2.0);
    this.sound.unlock();
    this.sound.playGobble();
    this.sound.startBgm();
    this.announce('Run started! Escape Farmer Jeb through the Barnyard, Pantry, and Kitchen.');
  }

  // Deterministic live-engine scene presets for real browser screenshot capture
  setupShot(shotName) {
    this.time = 4.2;
    if (shotName === 'title') {
      this.mode = 'title';
      this.stageIndex = 0;
      this.scrollX = 220;
      this.player.reset();
      this.player.x = 610;
      this.player.y = GROUND_Y - 46;
      this.player.grounded = false;
      this.player.dashTimer = 0.2;
      this.farmer.reset();
      this.farmer.x = 245;
      this.farmer.shout('DINNER TIME!', 2.0);
      this.ovens = [{ x: 1020 }];
      this.knives = [{ x: 830, y: 410, vx: -520, vy: 10, spin: false }];
      this.props = [{ kind: 'hay', x: 430 }];
      this.pickups = [
        { kind: 'acorn', x: 720, y: 455 },
        { kind: 'cranberry', x: 790, y: 430 },
      ];
      this.particles.spawnFeathers(570, 515, 7);
      this.particles.update(0.18);
    } else if (shotName === 'barnyard') {
      this.startNewRun(42);
      this.distance = 620;
      this.score = 1840;
      this.combo = 3;
      this.scrollX = 1850;
      this.player.x = 520;
      this.player.y = GROUND_Y - 96;
      this.player.grounded = false;
      this.player.dashTimer = 0.18;
      this.player.stamina = 76;
      this.farmer.x = 215;
      this.farmer.shout('GET BACK HERE!', 2.0);
      this.ovens = [{ x: 890 }];
      this.knives = [
        { x: 725, y: 430, vx: -540, vy: 0, spin: false },
        { x: 1120, y: 505, vx: -540, vy: 0, spin: true },
      ];
      this.props = [
        { kind: 'hay', x: 375 },
        { kind: 'flour', x: 1060 },
      ];
      this.pickups = [
        { kind: 'acorn', x: 615, y: 435 },
        { kind: 'cranberry', x: 810, y: 415 },
      ];
      this.particles.spawnFeathers(485, 495, 8);
      this.particles.update(0.18);
      this.particles.addCallout('+150 ACORN!', 615, 380, '#ffe580');
    } else if (shotName === 'kitchen') {
      this.startNewRun(99);
      this.stageIndex = 2;
      this.distance = 2780;
      this.score = 6420;
      this.combo = 5;
      this.scrollX = 4120;
      this.player.x = 560;
      this.player.y = GROUND_Y - 115;
      this.player.grounded = false;
      this.player.lives = 2;
      this.player.stamina = 84;
      this.farmer.x = 240;
      this.farmer.stunTimer = 1.1;
      this.ovens = [{ x: 775 }, { x: 1105 }];
      this.knives = [
        { x: 660, y: 425, vx: -620, vy: 20, spin: true },
        { x: 960, y: 365, vx: -620, vy: 0, spin: false },
      ];
      this.props = [{ kind: 'hay', x: 420 }];
      this.pickups = [{ kind: 'cranberry', x: 690, y: 390 }];
      this.particles.spawnFlourCloud(255, GROUND_Y - 70);
      this.particles.spawnFeathers(520, 470, 8);
      this.particles.update(0.24);
      this.particles.addCallout('FLOUR STUN!', 275, 412, '#ffffff');
    } else if (shotName === 'end') {
      this.startNewRun(77);
      this.mode = 'caught';
      this.stageIndex = 2;
      this.distance = 2640;
      this.score = 5980;
      this.bestScore = 6420;
      this.player.lives = 0;
      this.player.x = 520;
      this.farmer.x = 340;
      this.farmer.shoutTimer = 0;
      this.ovens = [{ x: 880 }];
      this.knives = [{ x: 650, y: 480, vx: -500, vy: 0, spin: false }];
      this.endReason = 'Outfoxed by Farmer Jeb in Kitchen Inferno!';
    }
    this.renderer.render(this);
  }

  update(dt) {
    this.time += dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    // Update falling leaves
    for (let i = 0; i < this.leaves.length; i++) {
      const l = this.leaves[i];
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      l.rot += l.vrot * dt;
      if (l.x < -20 || l.y > GROUND_Y) {
        l.x = WIDTH + 10 + this.rng() * 140;
        l.y = -10 + this.rng() * 240;
      }
    }

    const clicks = this.input.consumeClicks();
    if (this.input.wasPressed(['KeyM'])) {
      this.sound.toggleMute();
    }

    if (this.mode === 'title') {
      this.scrollX += 85 * dt;
      this.player.animTime += dt;
      if (this.input.wasPressed(['Space', 'Enter']) || clicks.length > 0) {
        this.startNewRun();
      }
      this.input.endFrame();
      return;
    }

    if (this.mode === 'caught' || this.mode === 'escaped') {
      this.particles.update(dt);
      if (this.input.wasPressed(['KeyR', 'Space', 'Enter']) || clicks.length > 0) {
        this.startNewRun(Math.floor(this.time * 1000) + 7);
      }
      this.input.endFrame();
      return;
    }

    // Playing state
    const stage = STAGES[this.stageIndex];
    const p = this.player;
    const f = this.farmer;

    // Horizontal controls (WASD / Arrows)
    let moveDir = 0;
    if (this.input.isDown(['ArrowLeft', 'KeyA'])) moveDir -= 1;
    if (this.input.isDown(['ArrowRight', 'KeyD'])) moveDir += 1;
    p.crouching = this.input.isDown(['ArrowDown', 'KeyS']) && p.grounded;

    // Dash on Shift or canvas click
    const wantDash = this.input.wasPressed(['ShiftLeft', 'ShiftRight', 'KeyK']) || clicks.length > 0;
    if (wantDash && p.dashTimer <= 0 && p.stamina >= PHYSICS.dashCost) {
      p.dashTimer = PHYSICS.dashDuration;
      p.stamina -= PHYSICS.dashCost;
      this.sound.playDash();
      this.particles.spawnFeathers(p.x - 16, p.y - 26, 6);
    }

    // Jump & flutter
    const jumpPressed = this.input.wasPressed(['Space', 'ArrowUp', 'KeyW']);
    const jumpHeld = this.input.isDown(['Space', 'ArrowUp', 'KeyW']);
    if (jumpPressed && p.grounded) {
      p.vy = PHYSICS.jumpVel;
      p.grounded = false;
      p.flutterTimer = PHYSICS.maxFlutterTime;
      this.sound.playJump();
      this.particles.spawnFeathers(p.x - 8, p.y - 12, 4);
    }

    // Physics integration
    if (p.dashTimer > 0) p.dashTimer = Math.max(0, p.dashTimer - dt);
    else p.stamina = Math.min(100, p.stamina + PHYSICS.staminaRegen * dt);

    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 1;
    }

    const runSpeed = stage.baseSpeed + (p.dashTimer > 0 ? PHYSICS.dashSpeedBoost : 0);
    this.scrollX += runSpeed * dt;
    this.distance += (runSpeed * dt) / 7.5;
    this.score += (runSpeed * dt) * 0.08 * this.combo;

    p.x = Math.max(240, Math.min(WIDTH - 190, p.x + moveDir * 350 * dt + (p.dashTimer > 0 ? 90 * dt : 0)));

    if (!p.grounded) {
      const fluttering = jumpHeld && p.vy > 0 && p.flutterTimer > 0;
      if (fluttering) p.flutterTimer -= dt;
      p.vy += (fluttering ? PHYSICS.flutterGravity : PHYSICS.gravity) * dt;
      p.y += p.vy * dt;
      if (p.y >= GROUND_Y) {
        p.y = GROUND_Y;
        p.vy = 0;
        p.grounded = true;
      }
    }

    // Check stage progression
    if (this.stageIndex < STAGES.length - 1 && this.distance >= STAGES[this.stageIndex + 1].startDist) {
      this.stageIndex++;
      this.sound.playGobble();
      this.particles.addCallout(STAGES[this.stageIndex].name, WIDTH / 2, 220, '#ffe580');
      this.farmer.shout('INTO THE KITCHEN!', 2.2);
    }

    // Check victory
    if (this.distance >= ESCAPE_GOAL_DIST) {
      this.mode = 'escaped';
      this.score += 1500 + p.lives * 500;
      if (this.score > this.bestScore) this.bestScore = this.score;
      this.endReason = 'Barnaby soared past the Freedom Gate into the autumn sunset!';
      this.sound.stopBgm();
      this.sound.playVictory();
      this.particles.spawnFeathers(p.x, p.y - 30, 16);
      this.announce(`Victory! Escaped with score ${Math.floor(this.score)}.`);
      this.input.endFrame();
      return;
    }

    // Stealth check behind hay bales
    p.hiding = false;
    for (let i = 0; i < this.props.length; i++) {
      const pr = this.props[i];
      if (pr.kind === 'hay' && p.crouching && Math.abs(p.x - pr.x) < 42) {
        p.hiding = true;
        break;
      }
    }

    // Farmer AI update (chases, backs off briefly when player hides, stunned by flour sack)
    if (f.shoutTimer > 0) f.shoutTimer -= dt;
    if (f.stunTimer > 0) {
      f.stunTimer = Math.max(0, f.stunTimer - dt);
      f.x = Math.max(70, f.x - 140 * dt);
    } else {
      const targetX = p.hiding ? Math.max(90, p.x - 320) : p.x - 135;
      const chaseDelta = targetX - f.x;
      const fSpeed = p.dashTimer > 0 ? -90 : (chaseDelta > 0 ? Math.min(stage.farmerSpeed * 0.42, chaseDelta * 1.4) : chaseDelta * 1.1);
      f.x = Math.max(85, Math.min(p.x - 62, f.x + fSpeed * dt));
    }

    // Spawners
    this.knifeTimer -= dt;
    if (this.knifeTimer <= 0) {
      this.knifeTimer = stage.knifeInterval * (0.75 + this.rng() * 0.45);
      const high = this.rng() < 0.48;
      this.knives.push({
        x: WIDTH + 60,
        y: high ? GROUND_Y - 120 - this.rng() * 75 : GROUND_Y - 40,
        vx: -(runSpeed + 220 + this.stageIndex * 55),
        vy: 0,
        spin: this.stageIndex >= 1 && this.rng() < 0.55,
      });
      this.sound.playKnifeWhoosh();
      if (f.stunTimer <= 0 && f.shoutTimer <= 0 && this.rng() < 0.4) {
        f.shout(this.stageIndex === 2 ? 'ROAST TIME!' : 'CARVE YA!', 1.5);
      }
    }

    this.ovenTimer -= dt;
    if (this.ovenTimer <= 0) {
      this.ovenTimer = stage.ovenInterval * (0.8 + this.rng() * 0.45);
      this.ovens.push({ x: WIDTH + 90 });
    }

    this.propTimer -= dt;
    if (this.propTimer <= 0) {
      this.propTimer = 3.2 + this.rng() * 2.2;
      this.props.push({ kind: this.rng() < 0.55 ? 'hay' : 'flour', x: WIDTH + 80 });
    }

    this.pickupTimer -= dt;
    if (this.pickupTimer <= 0) {
      this.pickupTimer = 1.15 + this.rng() * 0.9;
      this.pickups.push({
        kind: this.rng() < 0.24 ? 'cranberry' : 'acorn',
        x: WIDTH + 60,
        y: GROUND_Y - 55 - this.rng() * 115,
      });
    }

    const pBox = p.getHitbox();

    // Update props (flour sack traps stun farmer)
    for (let i = this.props.length - 1; i >= 0; i--) {
      const pr = this.props[i];
      pr.x -= runSpeed * dt;
      if (pr.x < -100) {
        this.props.splice(i, 1);
        continue;
      }
      if (pr.kind === 'flour' && Math.abs(pr.x - p.x) < 42 && Math.abs(GROUND_Y - p.y) < 55) {
        this.props.splice(i, 1);
        f.stunTimer = 2.6;
        f.shout('MY EYES!', 1.8);
        this.score += 200;
        this.sound.playFlourPoof();
        this.particles.spawnFlourCloud(f.x + 10, GROUND_Y - 70);
        this.particles.addCallout('FLOUR STUN +200!', pr.x, GROUND_Y - 90, '#ffffff');
      }
    }

    // Update pickups
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.x -= runSpeed * dt;
      if (pk.x < -60) {
        this.pickups.splice(i, 1);
        continue;
      }
      if (Math.abs(pk.x - p.x) < 38 && Math.abs(pk.y - (p.y - 28)) < 42) {
        this.pickups.splice(i, 1);
        this.sound.playPickup();
        if (pk.kind === 'cranberry') {
          p.stamina = 100;
          p.dashTimer = 0.35;
          this.score += 250;
          this.particles.spawnSparkles(pk.x, pk.y, '#ff5983');
          this.particles.addCallout('CRANBERRY BOOST!', pk.x, pk.y - 20, '#ff8fab');
        } else {
          this.combo = Math.min(8, this.combo + 1);
          this.comboTimer = 3.2;
          const pts = 100 * this.combo;
          this.score += pts;
          this.particles.spawnSparkles(pk.x, pk.y, '#ffe066');
          this.particles.addCallout(`+${pts}`, pk.x, pk.y - 18, '#ffe066');
        }
      }
    }

    // Update ovens
    for (let i = this.ovens.length - 1; i >= 0; i--) {
      const ov = this.ovens[i];
      ov.x -= runSpeed * dt;
      if (ov.x < -120) {
        this.ovens.splice(i, 1);
        continue;
      }
      const oBox = { x: ov.x - 36, y: GROUND_Y - 82, w: 72, h: 82 };
      if (p.invulnTimer <= 0 && rectsOverlap(pBox, oBox)) {
        this.damagePlayer('Singed by the 450°F Roast Oven!');
      }
    }

    // Update knives
    for (let i = this.knives.length - 1; i >= 0; i--) {
      const kn = this.knives[i];
      kn.x += kn.vx * dt;
      kn.y += kn.vy * dt;
      if (kn.x < -90) {
        this.knives.splice(i, 1);
        continue;
      }
      const kBox = { x: kn.x - 28, y: kn.y - 9, w: 54, h: 18 };
      if (p.invulnTimer <= 0 && !p.hiding && rectsOverlap(pBox, kBox)) {
        this.knives.splice(i, 1);
        this.damagePlayer("Clipped by Farmer Jeb's Carving Knife!");
      }
    }

    // Farmer grab check
    if (f.stunTimer <= 0 && !p.hiding && p.invulnTimer <= 0 && rectsOverlap(pBox, f.getHitbox())) {
      this.damagePlayer('Nabbed by Farmer Jeb!');
    }

    this.particles.update(dt);
    this.input.endFrame();
  }

  damagePlayer(reason) {
    const p = this.player;
    p.lives -= 1;
    p.invulnTimer = PHYSICS.invulnDuration;
    this.combo = 1;
    this.shakeTimer = 0.35;
    this.sound.playHit();
    this.particles.spawnFeathers(p.x, p.y - 28, 12);
    this.particles.addCallout('SQUAWK!', p.x, p.y - 68, '#ff6b6b');

    if (p.lives <= 0) {
      this.mode = 'caught';
      this.endReason = reason;
      if (this.score > this.bestScore) this.bestScore = this.score;
      this.sound.stopBgm();
      this.announce(`Caught! ${reason} Final score ${Math.floor(this.score)}.`);
    }
  }

  loop(now) {
    const dt = this.lastFrameTime ? Math.min(0.05, (now - this.lastFrameTime) / 1000) : 1 / 60;
    this.lastFrameTime = now;
    this.update(dt);
    this.renderer.render(this);
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  start() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) {
      this.setupShot(shot);
      return;
    }
    this.setupShot('title');
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }
}
