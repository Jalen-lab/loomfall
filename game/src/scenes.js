// The game's state machine and scoring table in one place: title,
// playing, paused and game over; the wiring from shard events to points,
// combo, lives and sound; and the deterministic scenes the screenshots
// are staged from.

import { PALETTE, RULES, SHARD_KINDS, VIEW } from './config.js';
import { makeRng } from './random.js';
import { Input } from './input.js';
import { SoundSynth } from './audio.js';
import { ThreadWeb } from './thread.js';
import { ShardField, shardShape } from './shards.js';
import { ParticleField } from './particles.js';
import { WaveDirector } from './waves.js';
import { Backdrop, drawLoom, drawShards, drawWeb } from './render.js';
import { drawHud, drawThreadReadout, drawWaveBanner } from './hud.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sound = new SoundSynth();
    this.backdrop = new Backdrop(makeRng(20261202));
    this.time = 0;
    this.shake = 0;
    this.frozen = false;
    this.stagedCover = false;
    this.hi = this.loadHi();
    this.resetWorld(makeRng(99));
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) {
      this.stageShot(shot, Number(params.get('seed') || 7) >>> 0);
    } else {
      this.showTitle();
    }
  }

  loadHi() {
    try {
      return Number(window.localStorage.getItem('loomfall-hi')) || 0;
    } catch {
      return 0;
    }
  }

  saveHi() {
    if (this.score <= this.hi) return;
    this.hi = this.score;
    try {
      window.localStorage.setItem('loomfall-hi', String(this.hi));
    } catch {
      // A browser that refuses storage just forgets the high score.
    }
  }

  resetWorld(rng) {
    this.rng = rng;
    this.web = new ThreadWeb();
    this.field = new ShardField(rng);
    this.particles = new ParticleField(rng);
    this.director = new WaveDirector();
    this.score = 0;
    this.lives = RULES.loomHearts;
    this.streak = 0;
    this.multiplier = 1;
    this.bestMultiplier = 1;
    this.comboTimer = 0;
    this.waveResolvedBase = 0;
    this.mode = 'title';
  }

  showTitle() {
    this.mode = 'title';
    this.web.anchors = [
      { x: 300, y: 320 },
      { x: 560, y: 180 },
      { x: 880, y: 270 },
    ];
    this.web.shuttle = { x: 1085, y: 175 };
    const drift = [
      ['drift', 240, 150], ['splinter', 430, 330], ['drift', 700, 90],
      ['aegis', 960, 300], ['gilded', 1120, 420], ['splinter', 150, 470],
      ['drift', 560, 430],
    ];
    for (const [kind, x, y] of drift) this.field.place(this.stagedShard(kind, x, y, this.rng));
  }

  startRun() {
    this.sound.unlock();
    this.resetWorld(makeRng((Date.now() % 2147483647) >>> 0));
    this.mode = 'playing';
    this.beginWave();
    this.sound.waveStart();
  }

  beginWave() {
    this.director.startNext();
    this.waveResolvedBase = this.field.resolvedTotal;
  }

  stagedShard(kind, x, y, rng, opts = {}) {
    const def = SHARD_KINDS[kind];
    return {
      kind,
      x,
      y,
      vx: 0,
      vy: opts.vy ?? 60,
      radius: def.radius * (opts.scale ?? 1),
      hp: opts.hp ?? def.hp,
      maxHp: def.hp,
      rot: opts.rot ?? rng.range(0, Math.PI * 2),
      rotSpeed: 0,
      sway: 0,
      swaySpeed: 1,
      immune: 0,
      verts: shardShape(rng, kind),
      fillColor: def.fill,
      edgeColor: def.edge,
    };
  }

  stageShot(name, seed) {
    const rng = makeRng(seed);
    this.resetWorld(rng);
    this.frozen = true;
    if (name === 'cover') this.stageCover(rng);
    else if (name === 'play') this.stagePlay(rng);
    else if (name === 'fever') this.stageFever(rng);
    else this.stageEnd(rng);
    for (let i = 0; i < 26; i++) this.particles.update(1 / 60);
  }

  stageCover(rng) {
    this.showTitle();
    this.stagedCover = true;
    this.score = 12480;
    this.hi = 24810;
    this.director.wave = 3;
    this.multiplier = 3;
    this.comboTimer = 1.5;
  }

  stagePlay(rng) {
    this.mode = 'playing';
    this.director.wave = 3;
    this.director.phase = 'active';
    this.director.quota = 18;
    this.director.spawned = 11;
    this.score = 8640;
    this.hi = 24810;
    this.multiplier = 5;
    this.comboTimer = 1.75;
    this.web.anchors = [
      { x: 210, y: 430 }, { x: 470, y: 250 }, { x: 760, y: 330 }, { x: 1010, y: 210 },
    ];
    this.web.shuttle = { x: 1150, y: 300 };
    const shards = [
      ['drift', 180, 120], ['splinter', 520, 90], ['aegis', 640, 240],
      ['drift', 880, 140], ['gilded', 1050, 80], ['splinter', 340, 520],
      ['drift', 1180, 430],
    ];
    for (const [kind, x, y] of shards) this.field.place(this.stagedShard(kind, x, y, rng));
    const cut = this.stagedShard('drift', 615, 290, rng);
    this.particles.halvesFrom(cut, 0.36);
    this.particles.burst(615, 290, '#5eeaff', 16, 300);
    this.particles.floater(615, 252, '+160', PALETTE.threadHot, 28);
  }

  stageFever(rng) {
    this.mode = 'playing';
    this.director.wave = 5;
    this.director.phase = 'active';
    this.director.quota = 26;
    this.director.spawned = 19;
    this.score = 21930;
    this.hi = 24810;
    this.lives = 2;
    this.multiplier = 8;
    this.comboTimer = 2.1;
    this.web.anchors = [
      { x: 170, y: 470 }, { x: 430, y: 300 }, { x: 700, y: 430 }, { x: 980, y: 260 },
    ];
    this.web.shuttle = { x: 1120, y: 470 };
    this.field.place(this.stagedShard('aegis', 560, 205, rng, { hp: 1, scale: 1.1 }));
    this.field.place(this.stagedShard('gilded', 820, 120, rng));
    this.field.place(this.stagedShard('mote', 700, 372, rng));
    this.field.place(this.stagedShard('mote', 300, 180, rng));
    this.field.place(this.stagedShard('splinter', 150, 300, rng));
    this.field.place(this.stagedShard('drift', 1080, 150, rng));
    this.field.place(this.stagedShard('drift', 905, 545, rng));
    const cut = this.stagedShard('splinter', 565, 365, rng);
    this.particles.halvesFrom(cut, 0.46);
    this.particles.burst(565, 365, '#c4a0ff', 18, 320);
    this.particles.floater(565, 322, 'DANGER +320', PALETTE.danger, 27);
  }

  stageEnd(rng) {
    this.mode = 'over';
    this.score = 24610;
    this.hi = 24810;
    this.director.wave = 6;
    this.bestMultiplier = 8;
    this.lives = 0;
    this.web.anchors = [{ x: 300, y: 300 }, { x: 620, y: 210 }];
    this.web.shuttle = { x: 900, y: 380 };
    this.field.place(this.stagedShard('drift', 240, 180, rng));
    this.field.place(this.stagedShard('splinter', 1020, 260, rng));
    const fallen = this.stagedShard('aegis', 640, 600, rng);
    this.particles.halvesFrom(fallen, 0.2);
    this.particles.burst(640, 612, '#ffb05c', 20, 260);
  }

  // ---- shard events: where the points are ----

  sliceEvents() {
    return {
      slice: (shard, hit, segLength, segAngle) => this.onSlice(shard, hit, segLength, segAngle),
      crack: (shard, hit) => this.onCrack(shard, hit),
      land: (shard) => this.onLand(shard),
      anchorShattered: (anchor) => this.onAnchorShattered(anchor),
    };
  }

  onSlice(shard, hit, segLength, segAngle) {
    this.streak += shard.kind === 'gilded' ? 2 : 1;
    this.comboTimer = RULES.comboWindowSeconds;
    this.multiplier = Math.min(RULES.comboMax, 1 + Math.floor(this.streak / 2));
    this.bestMultiplier = Math.max(this.bestMultiplier, this.multiplier);
    const spanBonus = Math.min(20, Math.floor(segLength / 30));
    const danger = hit.y >= RULES.dangerLineY;
    let points = (SHARD_KINDS[shard.kind].base + spanBonus) * this.multiplier;
    if (danger) points *= 2;
    this.score += points;
    this.particles.halvesFrom(shard, segAngle);
    this.particles.burst(hit.x, hit.y, shard.edgeColor, 16, 300);
    this.particles.floater(hit.x, hit.y - 18, `+${points}`, PALETTE.threadHot, 27);
    if (danger) this.particles.floater(hit.x, hit.y + 16, 'DANGER x2', PALETTE.danger, 17);
    this.sound.slice(this.multiplier);
  }

  onCrack(shard, hit) {
    this.particles.burst(hit.x, hit.y, shard.edgeColor, 8, 180);
    this.particles.floater(hit.x, hit.y - 14, 'CRACKED', PALETTE.inkDim, 17);
    this.sound.crack();
  }

  onLand(shard) {
    this.particles.burst(shard.x, VIEW.groundY - 8, '#c9a86a', 12, 200);
    if (shard.x < RULES.loomSpan.left || shard.x > RULES.loomSpan.right) return;
    this.lives -= 1;
    this.streak = 0;
    this.multiplier = 1;
    this.comboTimer = 0;
    this.shake = 0.35;
    this.particles.ring(shard.x, VIEW.loomY, PALETTE.danger, 110);
    this.particles.floater(shard.x, VIEW.loomY - 34, 'THE LOOM IS HIT', PALETTE.danger, 22);
    this.sound.land();
    if (this.lives <= 0) {
      this.mode = 'over';
      this.saveHi();
      this.sound.gameOver();
    }
  }

  onAnchorShattered(anchor) {
    this.particles.burst(anchor.x, anchor.y, PALETTE.anchorRing, 12, 220);
    this.particles.floater(anchor.x, anchor.y - 16, 'ANCHOR LOST', PALETTE.inkDim, 16);
    this.sound.anchorBreak();
  }

  // ---- the frame ----

  update(dt) {
    if (this.frozen) return;
    this.time += dt;
    this.shake = Math.max(0, this.shake - dt);
    this.web.shuttle.x = Math.max(10, Math.min(VIEW.width - 10, this.input.x));
    this.web.shuttle.y = Math.max(10, Math.min(VIEW.loomY - 14, this.input.y));

    if (this.input.wasPressed('KeyM')) this.sound.toggleMute();

    if (this.mode === 'title') {
      for (const shard of this.field.shards) {
        shard.y += shard.vy * 0.35 * dt;
        shard.rot += 0.3 * dt;
        if (shard.y > VIEW.groundY) shard.y = -50;
      }
      this.particles.update(dt);
      if (this.input.wasPressed('Enter') || this.input.takePlants() > 0) this.startRun();
      return;
    }

    if (this.mode === 'paused') {
      if (this.input.wasPressed('KeyP') || this.input.wasPressed('Enter')) this.mode = 'playing';
      return;
    }

    if (this.mode === 'over') {
      this.particles.update(dt);
      if (this.input.wasPressed('Enter') || this.input.wasPressed('KeyR')) this.startRun();
      return;
    }

    // playing
    if (this.input.wasPressed('KeyP')) {
      this.mode = 'paused';
      return;
    }
    const plants = this.input.takePlants();
    for (let i = 0; i < plants; i++) {
      const anchor = this.web.plantAnchor();
      this.particles.ring(anchor.x, anchor.y, PALETTE.anchorRing, 30);
      this.sound.plant();
    }
    if (this.director.update(dt)) {
      this.field.spawn(this.director.wave);
      this.director.noteSpawned();
    }
    this.field.update(dt, this.web, this.sliceEvents());
    this.director.resolved = this.field.resolvedTotal - this.waveResolvedBase;
    this.comboTimer -= dt;
    if (this.comboTimer <= 0) {
      this.streak = 0;
      this.multiplier = 1;
    }
    this.particles.update(dt);
    if (this.mode === 'playing' && this.director.cleared) {
      this.beginWave();
      this.sound.waveStart();
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      const j = this.shake * 14;
      ctx.translate(Math.sin(this.time * 61) * j, Math.cos(this.time * 53) * j * 0.6);
    }
    this.backdrop.draw(ctx, this.time);
    drawLoom(ctx, RULES.loomHearts - this.lives, this.time);
    drawShards(ctx, this.field, this.web, this.time);
    drawWeb(ctx, this.web, this.time);
    this.particles.draw(ctx);
    if (this.mode === 'title') {
      if (this.stagedCover) this.drawHudNow(ctx);
      this.drawTitle(ctx);
    } else {
      this.drawHudNow(ctx);
      drawThreadReadout(ctx, this.web.shuttle, this.web.totalLength());
      if (this.director.phase === 'banner' && this.mode === 'playing') {
        drawWaveBanner(ctx, this.director.wave, this.director.bannerT / 1.6);
      }
      if (this.mode === 'paused') this.drawPaused(ctx);
      if (this.mode === 'over') this.drawGameOver(ctx);
    }
    ctx.restore();
  }

  drawHudNow(ctx) {
    drawHud(ctx, {
      score: this.score,
      hi: Math.max(this.hi, this.score),
      lives: this.lives,
      wave: this.director.wave,
      multiplier: this.multiplier,
      comboHeat: this.comboTimer / RULES.comboWindowSeconds,
    });
  }

  drawTitle(ctx) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.shadowColor = PALETTE.thread;
    ctx.shadowBlur = 26;
    ctx.fillStyle = PALETTE.threadHot;
    ctx.font = `800 96px ${FONT}`;
    ctx.fillText('LOOMFALL', VIEW.width / 2, 218);
    ctx.shadowBlur = 0;
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 25px ${FONT}`;
    ctx.fillText('Slice the falling shards with a thread of gold.', VIEW.width / 2, 262);
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = `600 19px ${FONT}`;
    ctx.fillText('Cross a shard to slice it — never let one strike the Loom.', VIEW.width / 2, 296);
    ctx.fillText('MOUSE steer the shuttle · CLICK or SPACE plant an anchor (max 4)', VIEW.width / 2, 560);
    ctx.fillText('P pause · M mute · ENTER restart', VIEW.width / 2, 588);
    const blink = 0.55 + 0.45 * Math.sin(this.time * 3.2);
    ctx.globalAlpha = this.frozen ? 1 : blink;
    ctx.fillStyle = PALETTE.thread;
    ctx.font = `800 30px ${FONT}`;
    ctx.fillText('PRESS ENTER TO PLAY', VIEW.width / 2, 512);
    ctx.restore();
  }

  drawPaused(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(5, 7, 26, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `800 54px ${FONT}`;
    ctx.fillText('PAUSED', VIEW.width / 2, 350);
    ctx.font = `700 20px ${FONT}`;
    ctx.fillStyle = PALETTE.inkDim;
    ctx.fillText('P or ENTER to resume', VIEW.width / 2, 388);
    ctx.restore();
  }

  drawGameOver(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(5, 7, 26, 0.62)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `800 58px ${FONT}`;
    ctx.fillText('THE LOOM HAS FALLEN', VIEW.width / 2, 268);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `800 40px ${FONT}`;
    ctx.fillText(`FINAL SCORE ${String(this.score).padStart(6, '0')}`, VIEW.width / 2, 340);
    ctx.font = `700 24px ${FONT}`;
    ctx.fillStyle = PALETTE.thread;
    ctx.fillText(`WAVE REACHED ${this.director.wave} · BEST COMBO x${this.bestMultiplier}`, VIEW.width / 2, 384);
    const blink = 0.55 + 0.45 * Math.sin(this.time * 3.2);
    ctx.globalAlpha = this.frozen ? 1 : blink;
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText('PRESS ENTER TO WEAVE AGAIN', VIEW.width / 2, 448);
    ctx.restore();
  }
}
