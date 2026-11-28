import { ESCAPE_GOAL_DIST, GROUND_Y, HEIGHT, PALETTE, STAGES, WIDTH } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  render(state) {
    const ctx = this.ctx;
    ctx.save();
    if (state.shakeTimer > 0) {
      const mag = state.shakeTimer * 18;
      ctx.translate(Math.sin(state.time * 60) * mag, Math.cos(state.time * 52) * mag * 0.6);
    }

    const stage = STAGES[state.stageIndex];
    this.drawBackdrop(ctx, stage.theme, state.scrollX, state.time);
    this.drawAutumnLeaves(ctx, state.leaves, stage.theme);
    this.drawGround(ctx, stage.theme, state.scrollX);

    // Draw freedom gate when near escape goal
    if (state.distance > ESCAPE_GOAL_DIST - 420) {
      const gateX = state.player.x + (ESCAPE_GOAL_DIST - state.distance) * 2.2;
      this.drawFreedomGate(ctx, gateX, state.time);
    }

    // Draw cover props (hay bales & flour sacks)
    for (let i = 0; i < state.props.length; i++) {
      this.drawProp(ctx, state.props[i], state.time);
    }

    // Draw collectibles
    for (let i = 0; i < state.pickups.length; i++) {
      this.drawPickup(ctx, state.pickups[i], state.time);
    }

    // Draw roast ovens
    for (let i = 0; i < state.ovens.length; i++) {
      this.drawOven(ctx, state.ovens[i], state.time);
    }

    // Draw Farmer Jeb
    this.drawFarmer(ctx, state.farmer, state.time);

    // Draw Barnaby the Turkey
    this.drawTurkey(ctx, state.player, state.time);

    // Draw flying carving knives & edge telegraphs
    for (let i = 0; i < state.knives.length; i++) {
      this.drawKnife(ctx, state.knives[i], state.time);
    }

    // Draw particles & comic callouts
    this.drawParticles(ctx, state.particles);

    ctx.restore();

    // Draw UI layers
    if (state.mode === 'title') {
      this.drawTitleOverlay(ctx, state);
    } else if (state.mode === 'playing') {
      this.drawHud(ctx, state);
    } else if (state.mode === 'caught' || state.mode === 'escaped') {
      this.drawHud(ctx, state);
      this.drawEndOverlay(ctx, state);
    }
  }

  drawBackdrop(ctx, theme, scrollX, time) {
    if (theme === 'barnyard') {
      const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      sky.addColorStop(0, '#361f3f');
      sky.addColorStop(0.42, '#c04f26');
      sky.addColorStop(0.85, '#f2a444');
      sky.addColorStop(1, '#ffe091');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, WIDTH, GROUND_Y);

      // Harvest sun
      const sunGrad = ctx.createRadialGradient(970, 180, 15, 970, 180, 165);
      sunGrad.addColorStop(0, '#fff7cf');
      sunGrad.addColorStop(0.45, 'rgba(255, 212, 102, 0.72)');
      sunGrad.addColorStop(1, 'rgba(255, 160, 64, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(970, 180, 165, 0, Math.PI * 2);
      ctx.fill();

      // Far rolling autumn hills
      ctx.fillStyle = '#753121';
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y);
      for (let x = 0; x <= WIDTH; x += 40) {
        const y = 430 + Math.sin((x + scrollX * 0.12) * 0.005) * 48 + Math.cos((x + scrollX * 0.08) * 0.011) * 18;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(WIDTH, GROUND_Y);
      ctx.closePath();
      ctx.fill();

      // Parallax red barns & silos
      const barnSpan = 640;
      const offset = -((scrollX * 0.28) % barnSpan);
      for (let bx = offset - barnSpan; bx < WIDTH + barnSpan; bx += barnSpan) {
        this.drawBarnSilhouette(ctx, bx + 120, GROUND_Y - 22);
      }

      // Wooden fence posts
      const fenceSpan = 96;
      const fOff = -((scrollX * 0.65) % fenceSpan);
      ctx.fillStyle = '#5c311b';
      ctx.fillRect(0, GROUND_Y - 58, WIDTH, 9);
      ctx.fillRect(0, GROUND_Y - 32, WIDTH, 9);
      for (let fx = fOff; fx < WIDTH + fenceSpan; fx += fenceSpan) {
        ctx.fillStyle = '#6f3d21';
        ctx.fillRect(fx, GROUND_Y - 76, 14, 76);
      }
    } else if (theme === 'pantry') {
      // Warm timber harvest pantry
      const wall = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      wall.addColorStop(0, '#3a2216');
      wall.addColorStop(0.6, '#5c3621');
      wall.addColorStop(1, '#3d2114');
      ctx.fillStyle = wall;
      ctx.fillRect(0, 0, WIDTH, GROUND_Y);

      // Wood plank vertical lines
      const plankW = 80;
      const pOff = -((scrollX * 0.25) % plankW);
      ctx.strokeStyle = 'rgba(20, 9, 4, 0.35)';
      ctx.lineWidth = 2;
      for (let px = pOff; px < WIDTH + plankW; px += plankW) {
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, GROUND_Y);
        ctx.stroke();
      }

      // Pantry shelves with jars & pumpkins
      const shelfSpan = 360;
      const sOff = -((scrollX * 0.4) % shelfSpan);
      for (let sx = sOff - shelfSpan; sx < WIDTH + shelfSpan; sx += shelfSpan) {
        ctx.fillStyle = '#7b4928';
        ctx.fillRect(sx + 20, 220, 280, 16);
        ctx.fillRect(sx + 40, 360, 260, 16);
        // Cranberry jars
        for (let j = 0; j < 4; j++) {
          ctx.fillStyle = j % 2 === 0 ? '#c92a2a' : '#e08e24';
          roundRect(ctx, sx + 45 + j * 58, 174, 34, 46, 8);
          ctx.fill();
          ctx.fillStyle = '#f5deb3';
          ctx.fillRect(sx + 49 + j * 58, 168, 26, 8);
        }
        // Pumpkins on lower shelf
        ctx.fillStyle = '#eb771e';
        ctx.beginPath();
        ctx.ellipse(sx + 110, 336, 32, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4e6e24';
        ctx.fillRect(sx + 107, 305, 6, 12);
      }

      // Warm hanging lantern glow
      const lOff = -((scrollX * 0.3) % 420);
      for (let lx = lOff; lx < WIDTH + 420; lx += 420) {
        const lg = ctx.createRadialGradient(lx + 200, 120, 8, lx + 200, 120, 150);
        lg.addColorStop(0, 'rgba(255, 228, 145, 0.45)');
        lg.addColorStop(1, 'rgba(255, 160, 60, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx + 200, 120, 150, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Stage 3: Kitchen Inferno — warm copper & tile backdrop with roaring hearth glow
      const bg = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      bg.addColorStop(0, '#2a1210');
      bg.addColorStop(0.55, '#592017');
      bg.addColorStop(1, '#9c3618');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, WIDTH, GROUND_Y);

      // Subway kitchen tiles
      const tileW = 90;
      const tileH = 44;
      const tOff = -((scrollX * 0.35) % tileW);
      ctx.strokeStyle = 'rgba(255, 210, 165, 0.14)';
      ctx.lineWidth = 2;
      for (let y = 130; y < GROUND_Y; y += tileH) {
        const stagger = ((y / tileH) % 2) * (tileW / 2);
        for (let x = tOff - tileW; x < WIDTH + tileW; x += tileW) {
          ctx.strokeRect(x + stagger, y, tileW, tileH);
        }
      }

      // Hanging copper pots & cleaver rack
      const rackSpan = 340;
      const rOff = -((scrollX * 0.45) % rackSpan);
      ctx.fillStyle = '#332826';
      ctx.fillRect(0, 118, WIDTH, 10);
      for (let rx = rOff; rx < WIDTH + rackSpan; rx += rackSpan) {
        ctx.fillStyle = '#d97a36';
        ctx.beginPath();
        ctx.arc(rx + 90, 178, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9c4c1b';
        ctx.beginPath();
        ctx.arc(rx + 90, 178, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#332826';
        ctx.fillRect(rx + 86, 124, 8, 28);

        // Flickering hearth glow at wall base
        const pulse = 0.25 + 0.08 * Math.sin(time * 9 + rx);
        const hg = ctx.createRadialGradient(rx + 230, GROUND_Y - 30, 10, rx + 230, GROUND_Y - 30, 190);
        hg.addColorStop(0, `rgba(255, 118, 26, ${pulse})`);
        hg.addColorStop(1, 'rgba(255, 60, 0, 0)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(rx + 230, GROUND_Y - 30, 190, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawBarnSilhouette(ctx, x, baseY) {
    ctx.save();
    // Silo
    ctx.fillStyle = '#6c2119';
    ctx.fillRect(x + 150, baseY - 210, 58, 210);
    ctx.fillStyle = '#963b2a';
    ctx.beginPath();
    ctx.arc(x + 179, baseY - 210, 29, Math.PI, 0);
    ctx.fill();

    // Main barn body
    ctx.fillStyle = PALETTE.barnRed;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.lineTo(x, baseY - 120);
    ctx.lineTo(x + 38, baseY - 180);
    ctx.lineTo(x + 95, baseY - 212);
    ctx.lineTo(x + 152, baseY - 180);
    ctx.lineTo(x + 190, baseY - 120);
    ctx.lineTo(x + 190, baseY);
    ctx.closePath();
    ctx.fill();

    // Trim & X barn door
    ctx.strokeStyle = PALETTE.barnTrim;
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 56, baseY - 96, 78, 96);
    ctx.beginPath();
    ctx.moveTo(x + 56, baseY - 96);
    ctx.lineTo(x + 134, baseY);
    ctx.moveTo(x + 134, baseY - 96);
    ctx.lineTo(x + 56, baseY);
    ctx.stroke();

    // Hayloft window
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x + 78, baseY - 165, 34, 34);
    ctx.restore();
  }

  drawGround(ctx, theme, scrollX) {
    if (theme === 'barnyard') {
      ctx.fillStyle = '#6b421f';
      ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
      ctx.fillStyle = '#a36b24';
      ctx.fillRect(0, GROUND_Y, WIDTH, 16);
      const step = 64;
      const off = -(scrollX % step);
      ctx.fillStyle = '#c4862f';
      for (let x = off; x < WIDTH + step; x += step) {
        ctx.fillRect(x, GROUND_Y + 4, 30, 6);
      }
    } else if (theme === 'pantry') {
      ctx.fillStyle = '#472a19';
      ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
      ctx.fillStyle = '#704427';
      ctx.fillRect(0, GROUND_Y, WIDTH, 14);
      const step = 110;
      const off = -(scrollX % step);
      ctx.fillStyle = '#331c10';
      for (let x = off; x < WIDTH + step; x += step) {
        ctx.fillRect(x, GROUND_Y, 4, HEIGHT - GROUND_Y);
      }
    } else {
      // Checkered kitchen floor
      const tile = 56;
      const off = -(scrollX % (tile * 2));
      for (let row = 0; row < 3; row++) {
        for (let x = off - tile * 2; x < WIDTH + tile * 2; x += tile) {
          const isLight = (Math.round((x - off) / tile) + row) % 2 === 0;
          ctx.fillStyle = isLight ? '#ebd8bc' : '#3b2824';
          ctx.fillRect(x, GROUND_Y + row * 48, tile, 48);
        }
      }
      ctx.fillStyle = '#c97836';
      ctx.fillRect(0, GROUND_Y, WIDTH, 8);
    }
  }

  drawAutumnLeaves(ctx, leaves, theme) {
    if (theme === 'kitchen') return;
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i];
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, l.size, l.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawProp(ctx, prop, time) {
    ctx.save();
    if (prop.kind === 'hay') {
      // Golden hay bale stealth cover
      ctx.fillStyle = PALETTE.hayGold;
      roundRect(ctx, prop.x - 42, GROUND_Y - 52, 84, 52, 8);
      ctx.fill();
      ctx.strokeStyle = PALETTE.hayDark;
      ctx.lineWidth = 3;
      ctx.stroke();
      // Twine ties
      ctx.fillStyle = '#754815';
      ctx.fillRect(prop.x - 24, GROUND_Y - 52, 6, 52);
      ctx.fillRect(prop.x + 18, GROUND_Y - 52, 6, 52);
      // Stealth hint tag
      ctx.fillStyle = 'rgba(26, 15, 11, 0.72)';
      roundRect(ctx, prop.x - 32, GROUND_Y - 76, 64, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#ffe580';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDE (↓)', prop.x, GROUND_Y - 62);
    } else if (prop.kind === 'flour') {
      // Flour sack trap (jump/bump to blind Farmer Jeb!)
      const bob = Math.sin(time * 4 + prop.x) * 2;
      ctx.fillStyle = '#f5ebd6';
      ctx.beginPath();
      ctx.ellipse(prop.x, GROUND_Y - 26 + bob, 26, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b59d78';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#b84a27';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FLOUR', prop.x, GROUND_Y - 22 + bob);
    }
    ctx.restore();
  }

  drawPickup(ctx, p, time) {
    const bob = Math.sin(time * 6 + p.x * 0.05) * 6;
    ctx.save();
    ctx.translate(p.x, p.y + bob);
    if (p.kind === 'acorn') {
      // Golden Acorn
      ctx.fillStyle = '#f7c547';
      ctx.beginPath();
      ctx.ellipse(0, 4, 12, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a4419';
      ctx.beginPath();
      ctx.arc(0, -4, 13, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(-2, -20, 4, 7);
    } else if (p.kind === 'cranberry') {
      // Cranberry Turbo Boost
      ctx.fillStyle = '#ff2a55';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff9bb0';
      ctx.beginPath();
      ctx.arc(-4, -4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#52b748';
      ctx.beginPath();
      ctx.ellipse(6, -13, 8, 4, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawOven(ctx, oven, time) {
    ctx.save();
    const x = oven.x;
    const y = GROUND_Y;

    // Heat wave warning above oven
    const flamePulse = 0.75 + 0.25 * Math.sin(time * 18 + x);
    const glow = ctx.createRadialGradient(x, y - 48, 12, x, y - 48, 95);
    glow.addColorStop(0, `rgba(255, 130, 20, ${0.55 * flamePulse})`);
    glow.addColorStop(1, 'rgba(255, 60, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 48, 95, 0, Math.PI * 2);
    ctx.fill();

    // Stove chimney pipe
    ctx.fillStyle = '#222026';
    ctx.fillRect(x + 22, y - 134, 18, 44);
    ctx.fillStyle = '#3b3742';
    ctx.fillRect(x + 18, y - 140, 26, 8);

    // Main cast-iron oven body
    ctx.fillStyle = PALETTE.ovenIron;
    roundRect(ctx, x - 48, y - 96, 96, 96, 10);
    ctx.fill();
    ctx.strokeStyle = '#575261';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Brass dial & "450°F" tag
    ctx.fillStyle = '#e0a943';
    ctx.fillRect(x - 40, y - 88, 80, 18);
    ctx.fillStyle = '#1f1410';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ROAST 450°F', x, y - 75);

    // Glowing open oven window with dancing flames
    const fireGrad = ctx.createLinearGradient(x, y - 62, x, y - 12);
    fireGrad.addColorStop(0, '#ff3b14');
    fireGrad.addColorStop(0.6, '#ff8f1f');
    fireGrad.addColorStop(1, '#fff199');
    ctx.fillStyle = fireGrad;
    roundRect(ctx, x - 34, y - 62, 68, 48, 6);
    ctx.fill();

    // Animated flame tongues
    ctx.fillStyle = '#fff5b8';
    for (let f = -1; f <= 1; f++) {
      const fh = 16 + Math.sin(time * 22 + f * 2.1) * 7;
      ctx.beginPath();
      ctx.moveTo(x + f * 18 - 8, y - 14);
      ctx.quadraticCurveTo(x + f * 18, y - 14 - fh * 1.4, x + f * 18 + 8, y - 14);
      ctx.fill();
    }

    // Iron oven grates
    ctx.strokeStyle = '#231e24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 34, y - 38);
    ctx.lineTo(x + 34, y - 38);
    ctx.stroke();

    ctx.restore();
  }

  drawKnife(ctx, knife, time) {
    ctx.save();
    // Red telegraph marker if entering from offscreen right
    if (knife.x > WIDTH - 20) {
      ctx.fillStyle = 'rgba(255, 45, 35, 0.92)';
      roundRect(ctx, WIDTH - 58, knife.y - 20, 44, 40, 10);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', WIDTH - 36, knife.y + 8);
      ctx.restore();
      return;
    }

    ctx.translate(knife.x, knife.y);
    ctx.rotate(knife.spin ? time * -14 : Math.atan2(knife.vy, knife.vx) + Math.PI);

    // Motion streak
    ctx.strokeStyle = 'rgba(255, 240, 210, 0.55)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(66, 0);
    ctx.stroke();

    // Gleaming carving blade
    ctx.fillStyle = PALETTE.knifeSteel;
    ctx.beginPath();
    ctx.moveTo(-36, -2);
    ctx.quadraticCurveTo(-18, -11, 14, -10);
    ctx.lineTo(14, 7);
    ctx.lineTo(-28, 5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8b99ab';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Blade shine highlight
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-16, -6, 24, 3);

    // Riveted wooden handle
    ctx.fillStyle = '#63341b';
    roundRect(ctx, 14, -7, 24, 13, 3);
    ctx.fill();
    ctx.fillStyle = '#d9b56c';
    ctx.beginPath();
    ctx.arc(21, 0, 2.2, 0, Math.PI * 2);
    ctx.arc(31, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawFarmer(ctx, farmer, time) {
    ctx.save();
    const stride = farmer.stunTimer > 0 ? 0 : Math.sin(time * 14) * 10;
    const x = farmer.x;
    const y = farmer.y;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots & legs
    ctx.strokeStyle = '#332218';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 30);
    ctx.lineTo(x - 14 - stride, y - 4);
    ctx.moveTo(x + 10, y - 30);
    ctx.lineTo(x + 14 + stride, y - 4);
    ctx.stroke();

    // Flannel shirt & denim overalls
    ctx.fillStyle = '#b82e24';
    roundRect(ctx, x - 26, y - 82, 52, 54, 12);
    ctx.fill();
    ctx.fillStyle = '#2d4c73';
    ctx.fillRect(x - 22, y - 56, 44, 30);

    // White butcher apron
    ctx.fillStyle = farmer.stunTimer > 0 ? '#ffffff' : '#f5efe6';
    ctx.fillRect(x - 12, y - 74, 32, 50);

    // Chasing arm holding carving knife
    ctx.save();
    ctx.translate(x + 22, y - 66);
    ctx.rotate(-0.35 + Math.sin(time * 16) * 0.25);
    ctx.fillStyle = '#e8b38c';
    ctx.fillRect(0, -5, 22, 10);
    // Held carving knife
    ctx.fillStyle = '#dce6f2';
    ctx.beginPath();
    ctx.moveTo(22, -4);
    ctx.lineTo(60, -10);
    ctx.lineTo(54, 4);
    ctx.lineTo(22, 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Head
    ctx.fillStyle = '#f2be94';
    ctx.beginPath();
    ctx.arc(x + 2, y - 98, 21, 0, Math.PI * 2);
    ctx.fill();

    // Angry brows & mustache
    ctx.strokeStyle = '#4a2612';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 4, y - 104);
    ctx.lineTo(x + 18, y - 99);
    ctx.stroke();
    ctx.fillStyle = '#1f120b';
    ctx.beginPath();
    ctx.arc(x + 12, y - 96, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#733b1d';
    ctx.beginPath();
    ctx.ellipse(x + 12, y - 88, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Straw farmer hat
    ctx.fillStyle = '#e6b84c';
    ctx.beginPath();
    ctx.ellipse(x + 2, y - 114, 34, 8, -0.06, 0, Math.PI * 2);
    ctx.fill();
    roundRect(ctx, x - 16, y - 134, 36, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#a8231c';
    ctx.fillRect(x - 16, y - 120, 36, 5);

    // Stunned flour stars
    if (farmer.stunTimer > 0) {
      ctx.fillStyle = '#ffe566';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ STUNNED! ★', x + 4, y - 146);
    } else if (farmer.shoutTimer > 0 && farmer.shoutText) {
      // Comic shout bubble
      ctx.fillStyle = '#fff9ec';
      roundRect(ctx, x - 48, y - 178, 146, 30, 10);
      ctx.fill();
      ctx.strokeStyle = '#2b160d';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#b81d18';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(farmer.shoutText, x + 25, y - 158);
    }

    ctx.restore();
  }

  drawTurkey(ctx, player, time) {
    ctx.save();
    if (player.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const x = player.x;
    const y = player.y;
    const crouchScale = player.crouching ? 0.68 : 1.0;

    // Ground shadow
    const alt = Math.max(0, GROUND_Y - y);
    const shadowScale = Math.max(0.35, 1 - alt / 260);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 3, 30 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(x, y);
    ctx.scale(1, crouchScale);

    // Dash aura
    if (player.dashTimer > 0) {
      ctx.fillStyle = 'rgba(255, 198, 66, 0.36)';
      ctx.beginPath();
      ctx.ellipse(-18, -28, 48, 28, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Plumed 7-feather autumn tail fan
    const tailColors = ['#9c221b', '#d44524', '#f08624', '#f7c547', '#f08624', '#d44524', '#9c221b'];
    const tailBob = Math.sin(time * 16) * 0.08;
    for (let i = 0; i < 7; i++) {
      ctx.save();
      ctx.translate(-16, -28);
      ctx.rotate(-2.5 + i * 0.34 + tailBob);
      ctx.fillStyle = tailColors[i];
      ctx.beginPath();
      ctx.ellipse(22, 0, 24, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff1cf';
      ctx.beginPath();
      ctx.arc(40, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Running legs
    const legSwing = player.grounded ? Math.sin(time * 22) * 11 : 8;
    ctx.strokeStyle = '#f2a922';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(-8 - legSwing, 0);
    ctx.moveTo(8, -12);
    ctx.lineTo(10 + legSwing, 0);
    ctx.stroke();

    // Plump turkey body
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, -28, 27, 22, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBreast;
    ctx.beginPath();
    ctx.ellipse(6, -26, 17, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flapping wing
    const wingAngle = player.grounded ? Math.sin(time * 16) * 0.25 : Math.sin(time * 36) * 0.9;
    ctx.save();
    ctx.translate(-2, -30);
    ctx.rotate(wingAngle);
    ctx.fillStyle = '#522914';
    ctx.beginPath();
    ctx.ellipse(-6, 4, 17, 9, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Neck & head
    ctx.fillStyle = '#7d4426';
    ctx.beginPath();
    ctx.ellipse(20, -48, 12, 14, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Red snood & wattle
    ctx.fillStyle = PALETTE.wattleRed;
    ctx.beginPath();
    ctx.ellipse(28, -37, 5, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.fillStyle = PALETTE.beakGold;
    ctx.beginPath();
    ctx.moveTo(29, -51);
    ctx.lineTo(44, -46);
    ctx.lineTo(29, -42);
    ctx.closePath();
    ctx.fill();

    // Wide comic panic eye
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(23, -52, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#140c08';
    ctx.beginPath();
    ctx.arc(24.5, -52, 3, 0, Math.PI * 2);
    ctx.fill();

    // Hiding badge if crouched behind hay bale
    if (player.hiding) {
      ctx.fillStyle = 'rgba(76, 217, 100, 0.92)';
      roundRect(ctx, -32, -88, 64, 22, 8);
      ctx.fill();
      ctx.fillStyle = '#0f2914';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HIDDEN', 0, -73);
    }

    ctx.restore();
  }

  drawFreedomGate(ctx, x, time) {
    ctx.save();
    const glow = 0.55 + 0.2 * Math.sin(time * 6);
    const g = ctx.createRadialGradient(x, GROUND_Y - 90, 20, x, GROUND_Y - 90, 150);
    g.addColorStop(0, `rgba(255, 232, 128, ${glow})`);
    g.addColorStop(1, 'rgba(255, 200, 80, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, GROUND_Y - 90, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#78461c';
    ctx.fillRect(x - 54, GROUND_Y - 190, 16, 190);
    ctx.fillRect(x + 38, GROUND_Y - 190, 16, 190);
    ctx.fillStyle = '#e8a838';
    roundRect(ctx, x - 70, GROUND_Y - 214, 140, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#2b150b';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FREEDOM GATE', x, GROUND_Y - 192);
    ctx.restore();
  }

  drawParticles(ctx, particles) {
    for (let i = 0; i < particles.items.length; i++) {
      const p = particles.items[i];
      ctx.save();
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = p.kind === 'puff' ? alpha * 0.48 : alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.kind === 'feather') {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    for (let i = 0; i < particles.callouts.length; i++) {
      const c = particles.callouts[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, c.life / c.maxLife);
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#1f0e08';
      ctx.lineWidth = 4;
      ctx.strokeText(c.text, c.x, c.y);
      ctx.fillStyle = c.color;
      ctx.fillText(c.text, c.x, c.y);
      ctx.restore();
    }
  }

  drawHud(ctx, state) {
    ctx.save();
    // Top HUD container
    ctx.fillStyle = PALETTE.hudBg;
    roundRect(ctx, 20, 16, WIDTH - 40, 72, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hudBorder;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Score & Combo
    ctx.fillStyle = '#ffd27d';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE', 42, 38);
    ctx.fillStyle = PALETTE.textCream;
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(String(Math.floor(state.score)).padStart(5, '0'), 42, 70);

    if (state.combo > 1) {
      ctx.fillStyle = '#ff9f1c';
      roundRect(ctx, 148, 44, 62, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#241108';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`x${state.combo}`, 179, 62);
    }

    // Lives (hearts)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd27d';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('LIVES', 238, 38);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < state.player.lives ? '#ff4242' : 'rgba(255,255,255,0.2)';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('♥', 238 + i * 28, 69);
    }

    // Center Escape Progress Bar + Stage Name
    const stage = STAGES[state.stageIndex];
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe5a3';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`${stage.name}  ·  ${Math.floor(state.distance)}m / ${ESCAPE_GOAL_DIST}m`, 640, 38);

    const barX = 390;
    const barW = 500;
    const pct = Math.min(1, state.distance / ESCAPE_GOAL_DIST);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    roundRect(ctx, barX, 50, barW, 18, 9);
    ctx.fill();
    const progGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    progGrad.addColorStop(0, '#f08624');
    progGrad.addColorStop(1, '#4cd964');
    ctx.fillStyle = progGrad;
    roundRect(ctx, barX, 50, Math.max(16, barW * pct), 18, 9);
    ctx.fill();

    // Stage markers and turkey runner indicator on progress bar
    ctx.fillStyle = '#1f1009';
    ctx.fillRect(barX + barW * (1000 / ESCAPE_GOAL_DIST), 50, 2, 18);
    ctx.fillRect(barX + barW * (2100 / ESCAPE_GOAL_DIST), 50, 2, 18);
    const runnerX = barX + Math.max(12, Math.min(barW - 10, barW * pct));
    ctx.fillStyle = '#fff5d6';
    ctx.beginPath();
    ctx.arc(runnerX, 59, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d44524';
    ctx.beginPath();
    ctx.arc(runnerX, 59, 5, 0, Math.PI * 2);
    ctx.fill();

    // Dash Stamina gauge
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd27d';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('DASH STAMINA', 930, 38);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(ctx, 930, 48, 175, 18, 9);
    ctx.fill();
    ctx.fillStyle = state.player.stamina >= 34 ? '#ffd43b' : '#ff6b6b';
    roundRect(ctx, 930, 48, 175 * (state.player.stamina / 100), 18, 9);
    ctx.fill();

    // Farmer proximity alert badge
    const gap = Math.max(0, state.player.x - state.farmer.x);
    const danger = gap < 220 && state.farmer.stunTimer <= 0;
    ctx.fillStyle = danger ? 'rgba(255, 59, 48, 0.92)' : 'rgba(76, 217, 100, 0.25)';
    roundRect(ctx, 1126, 28, 116, 46, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(danger ? '! SPOTTED !' : 'GAP SAFE', 1184, 48);
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`${Math.floor(gap)} px`, 1184, 65);

    ctx.restore();
  }

  drawTitleOverlay(ctx, state) {
    ctx.save();
    // Soft top vignette keeping the live chase scene vibrant at the bottom
    const vig = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    vig.addColorStop(0, 'rgba(24, 11, 8, 0.68)');
    vig.addColorStop(0.52, 'rgba(24, 11, 8, 0.22)');
    vig.addColorStop(1, 'rgba(24, 11, 8, 0.36)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Title Banner
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffcf66';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('THANKSGIVING GREAT ESCAPE', WIDTH / 2, 110);

    ctx.font = '900 78px "Trebuchet MS", sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#331208';
    ctx.strokeText('GOBBLE BREAKOUT', WIDTH / 2, 188);
    const titleGrad = ctx.createLinearGradient(0, 120, 0, 200);
    titleGrad.addColorStop(0, '#fff4c2');
    titleGrad.addColorStop(0.5, '#f7b733');
    titleGrad.addColorStop(1, '#e85d04');
    ctx.fillStyle = titleGrad;
    ctx.fillText('GOBBLE BREAKOUT', WIDTH / 2, 188);

    ctx.fillStyle = '#fff2d9';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText("Outrun Farmer Jeb · Dodge Carving Knives & 450°F Ovens · Reach the Freedom Gate!", WIDTH / 2, 232);

    // Big Golden Play Button
    const pulse = 1 + Math.sin(state.time * 5) * 0.025;
    ctx.save();
    ctx.translate(WIDTH / 2, 315);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#f28f1d';
    roundRect(ctx, -165, -38, 330, 76, 18);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fff1c2';
    ctx.stroke();
    ctx.fillStyle = '#240f07';
    ctx.font = '900 28px sans-serif';
    ctx.fillText('▶  START ESCAPE', 0, 10);
    ctx.restore();

    // Controls Legend Bar at bottom
    ctx.fillStyle = 'rgba(22, 12, 8, 0.86)';
    roundRect(ctx, 180, 622, WIDTH - 360, 72, 14);
    ctx.fill();
    ctx.strokeStyle = '#e99e3d';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffe5a3';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('CONTROLS:   [A/D / ←→] Move    [SPACE / W / ↑] Jump & Hold Flutter    [SHIFT / Click] Dash    [S / ↓] Duck & Hide in Hay', WIDTH / 2, 653);
    ctx.fillStyle = '#d8c5a8';
    ctx.font = '14px sans-serif';
    ctx.fillText('3 Escalating Stages: Golden Barnyard → Harvest Pantry → Kitchen Inferno  |  Bump Flour Sacks to Stun Farmer Jeb!', WIDTH / 2, 678);

    ctx.restore();
  }

  drawEndOverlay(ctx, state) {
    ctx.save();
    ctx.fillStyle = 'rgba(18, 9, 6, 0.72)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const cardW = 640;
    const cardH = 380;
    const cx = (WIDTH - cardW) / 2;
    const cy = 165;
    const isWin = state.mode === 'escaped';

    ctx.fillStyle = '#26140d';
    roundRect(ctx, cx, cy, cardW, cardH, 22);
    ctx.fill();
    ctx.strokeStyle = isWin ? '#4cd964' : '#ff5a36';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = isWin ? '#6ee783' : '#ff6b4a';
    ctx.font = '900 46px sans-serif';
    ctx.fillText(isWin ? 'FREEDOM! YOU ESCAPED!' : 'CAUGHT! DINNER TIME!', WIDTH / 2, cy + 72);

    ctx.fillStyle = '#ffe9c2';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(state.endReason, WIDTH / 2, cy + 114);

    // Stats grid
    const stats = [
      ['FINAL SCORE', String(Math.floor(state.score))],
      ['DISTANCE', `${Math.floor(state.distance)} m`],
      ['STAGE REACHED', STAGES[state.stageIndex].shortName],
      ['BEST SCORE', String(Math.floor(state.bestScore))],
    ];
    for (let i = 0; i < stats.length; i++) {
      const sx = cx + 42 + i * 142;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      roundRect(ctx, sx, cy + 144, 130, 82, 12);
      ctx.fill();
      ctx.fillStyle = '#f5b85b';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(stats[i][0], sx + 65, cy + 170);
      ctx.fillStyle = '#fff8eb';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(stats[i][1], sx + 65, cy + 206);
    }

    // Play Again button with generous horizontal padding
    ctx.fillStyle = isWin ? '#4cd964' : '#f28f1d';
    roundRect(ctx, WIDTH / 2 - 185, cy + 266, 370, 68, 16);
    ctx.fill();
    ctx.strokeStyle = '#fff5d6';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#1f0f08';
    ctx.font = '900 23px sans-serif';
    ctx.fillText('↻  PLAY AGAIN  (R / CLICK)', WIDTH / 2, cy + 308);

    ctx.restore();
  }
}
