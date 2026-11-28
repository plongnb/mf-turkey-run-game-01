import { GROUND_Y, PHYSICS, WIDTH } from './config.js';

export function createSeededRng(seed = 1337) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export class TurkeyPlayer {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 340;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.width = 62;
    this.height = 58;
    this.grounded = true;
    this.crouching = false;
    this.hiding = false;
    this.flutterTimer = 0;
    this.dashTimer = 0;
    this.stamina = 100;
    this.lives = PHYSICS.maxLives;
    this.invulnTimer = 0;
    this.animTime = 0;
    this.facing = 1;
    this.featherShield = false;
  }

  getHitbox() {
    const h = this.crouching ? 34 : 50;
    return {
      x: this.x - 22,
      y: this.y - h,
      w: 44,
      h,
    };
  }
}

export class FarmerAI {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 120;
    this.y = GROUND_Y;
    this.state = 'chase'; // chase | search | throw | stunned
    this.stateTimer = 0;
    this.stunTimer = 0;
    this.throwCooldown = 2.0;
    this.animTime = 0;
    this.shoutText = '';
    this.shoutTimer = 0;
    this.spotted = true;
  }

  shout(text, duration = 1.6) {
    this.shoutText = text;
    this.shoutTimer = duration;
  }

  getHitbox() {
    return {
      x: this.x - 28,
      y: this.y - 98,
      w: 56,
      h: 98,
    };
  }
}

export class ParticleSystem {
  constructor() {
    this.items = [];
    this.callouts = [];
  }

  clear() {
    this.items.length = 0;
    this.callouts.length = 0;
  }

  spawnFeathers(x, y, count = 8) {
    const colors = ['#d44524', '#f08624', '#f7c547', '#fff1d0', '#8f241c'];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (i % 3) * 0.2;
      const spd = 80 + (i % 4) * 55;
      this.items.push({
        kind: 'feather',
        x,
        y,
        vx: Math.cos(ang) * spd - 40,
        vy: Math.sin(ang) * spd - 90,
        rot: ang,
        vrot: (i % 2 === 0 ? 1 : -1) * 5.5,
        life: 0.75 + (i % 3) * 0.15,
        maxLife: 1.0,
        color: colors[i % colors.length],
        size: 11 + (i % 4) * 2,
      });
    }
  }

  spawnFlourCloud(x, y) {
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16;
      const spd = 45 + (i % 5) * 38;
      this.items.push({
        kind: 'puff',
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        rot: 0,
        vrot: 0,
        life: 0.9,
        maxLife: 0.9,
        color: '#fff8ec',
        size: 18 + (i % 4) * 8,
      });
    }
  }

  spawnSparkles(x, y, color = '#ffe066') {
    for (let i = 0; i < 7; i++) {
      const ang = (Math.PI * 2 * i) / 7;
      this.items.push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(ang) * 110,
        vy: Math.sin(ang) * 110 - 40,
        rot: 0,
        vrot: 0,
        life: 0.45,
        maxLife: 0.45,
        color,
        size: 6,
      });
    }
  }

  addCallout(text, x, y, color = '#ffe580') {
    this.callouts.push({ text, x, y, vy: -55, life: 1.1, maxLife: 1.1, color });
  }

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.items.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      if (p.kind === 'feather') p.vy += 260 * dt;
      else if (p.kind === 'puff') {
        p.vx *= 0.95;
        p.vy *= 0.95;
      }
    }
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life -= dt;
      if (c.life <= 0) {
        this.callouts.splice(i, 1);
        continue;
      }
      c.y += c.vy * dt;
    }
  }
}

export function createAutumnLeaves(rng, count = 22) {
  const colors = ['#d44524', '#f08624', '#f7c547', '#b8321a'];
  const leaves = [];
  for (let i = 0; i < count; i++) {
    leaves.push({
      x: rng() * WIDTH,
      y: rng() * (GROUND_Y - 40),
      vx: -40 - rng() * 65,
      vy: 22 + rng() * 35,
      rot: rng() * Math.PI * 2,
      vrot: (rng() - 0.5) * 3.5,
      size: 7 + rng() * 6,
      color: colors[i % colors.length],
    });
  }
  return leaves;
}
