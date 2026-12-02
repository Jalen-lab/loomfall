// All the drawing of the world itself: the indigo night and its parallax
// stars, the spire ridge, the glowing Loom, the golden thread with its
// anchors and shuttle, and the glassy shards. State lives elsewhere; this
// file only paints it.

import { PALETTE, VIEW } from './config.js';

export class Backdrop {
  constructor(rng) {
    this.starsFar = [];
    this.starsNear = [];
    for (let i = 0; i < 130; i++) {
      this.starsFar.push({ x: rng.range(0, VIEW.width), y: rng.range(0, 560), r: rng.range(0.6, 1.3), tw: rng.range(0, 6) });
    }
    for (let i = 0; i < 60; i++) {
      this.starsNear.push({ x: rng.range(0, VIEW.width), y: rng.range(0, 520), r: rng.range(1.2, 2.2), tw: rng.range(0, 6) });
    }
    this.ridgeFar = this.makeRidge(rng, 596, 46);
    this.ridgeNear = this.makeRidge(rng, 640, 60);
  }

  makeRidge(rng, baseY, jag) {
    const pts = [{ x: -20, y: VIEW.height }];
    let x = -20;
    let y = baseY + rng.range(-8, 8);
    pts.push({ x, y });
    while (x < VIEW.width + 20) {
      x += rng.range(46, 110);
      y = baseY + rng.range(-jag, jag * 0.4);
      pts.push({ x, y });
      if (rng.chance(0.3)) {
        pts.push({ x: x + 9, y: y - rng.range(26, 74) });
        pts.push({ x: x + 18, y });
      }
    }
    pts.push({ x: VIEW.width + 20, y: VIEW.height });
    return pts;
  }

  draw(ctx, t) {
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    grad.addColorStop(0, PALETTE.skyTop);
    grad.addColorStop(0.55, PALETTE.skyMid);
    grad.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    this.drawStars(ctx, this.starsFar, t, 0.5);
    this.drawStars(ctx, this.starsNear, t, 0.9);
    this.drawRidge(ctx, this.ridgeFar, PALETTE.spireFar);
    this.drawRidge(ctx, this.ridgeNear, PALETTE.spireNear);
  }

  drawStars(ctx, stars, t, alpha) {
    for (const star of stars) {
      const glow = 0.55 + 0.45 * Math.sin(t * 1.4 + star.tw);
      ctx.globalAlpha = alpha * glow;
      ctx.fillStyle = PALETTE.starBright;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawRidge(ctx, pts, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawLoom(ctx, crackLevel, t) {
  const { loomY } = VIEW;
  const left = 440;
  const right = 840;
  const pulse = 0.75 + 0.25 * Math.sin(t * 2.2);
  ctx.save();
  // The warp beam: a glowing bar the whole web hangs from.
  ctx.shadowColor = PALETTE.loomGlow;
  ctx.shadowBlur = 18 * pulse;
  ctx.fillStyle = PALETTE.loomWood;
  ctx.fillRect(left, loomY, right - left, 16);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.loomGlow;
  ctx.fillRect(left, loomY, right - left, 4);
  // Posts and feet.
  ctx.fillStyle = PALETTE.spireNear;
  ctx.fillRect(left + 8, loomY + 16, 18, VIEW.height - loomY - 16);
  ctx.fillRect(right - 26, loomY + 16, 18, VIEW.height - loomY - 16);
  // Warp threads hanging off the beam.
  ctx.strokeStyle = 'rgba(255, 215, 106, 0.35)';
  ctx.lineWidth = 1.4;
  for (let x = left + 22; x < right - 10; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, loomY + 16);
    ctx.lineTo(x, loomY + 34 + 5 * Math.sin(t * 2 + x));
    ctx.stroke();
  }
  // The name plate.
  ctx.font = '800 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('THE LOOM', VIEW.width / 2, loomY + 58);
  if (crackLevel > 0) drawLoomCracks(ctx, crackLevel, left, right, loomY);
  ctx.restore();
}

function drawLoomCracks(ctx, crackLevel, left, right, loomY) {
  ctx.strokeStyle = PALETTE.danger;
  ctx.lineWidth = 2.2;
  const cracks = [
    [[520, loomY + 2], [536, loomY + 9], [528, loomY + 15]],
    [[648, loomY + 1], [640, loomY + 8], [652, loomY + 14]],
    [[742, loomY + 3], [730, loomY + 10], [744, loomY + 15]],
  ];
  for (let i = 0; i < Math.min(crackLevel, cracks.length); i++) {
    ctx.beginPath();
    ctx.moveTo(cracks[i][0][0], cracks[i][0][1]);
    for (let j = 1; j < cracks[i].length; j++) ctx.lineTo(cracks[i][j][0], cracks[i][j][1]);
    ctx.stroke();
  }
}

export function drawWeb(ctx, web, t) {
  const pts = web.points();
  ctx.save();
  ctx.strokeStyle = PALETTE.thread;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.shadowColor = PALETTE.thread;
  ctx.shadowBlur = 10 + 3 * Math.sin(t * 3);
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
  ctx.shadowBlur = 0;
  // The warp knot where the thread leaves the Loom.
  ctx.fillStyle = PALETTE.threadHot;
  ctx.beginPath();
  ctx.arc(web.warp.x, web.warp.y, 5, 0, Math.PI * 2);
  ctx.fill();
  // Anchors: golden rings with a bright core.
  for (const anchor of web.anchors) {
    ctx.strokeStyle = PALETTE.anchorRing;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(anchor.x, anchor.y, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.threadHot;
    ctx.beginPath();
    ctx.arc(anchor.x, anchor.y, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // The shuttle: a little golden needle at the free end.
  ctx.translate(web.shuttle.x, web.shuttle.y);
  ctx.rotate(Math.sin(t * 2.4) * 0.35);
  ctx.fillStyle = PALETTE.threadHot;
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(6, 4);
  ctx.lineTo(0, 13);
  ctx.lineTo(-6, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.skyTop;
  ctx.beginPath();
  ctx.arc(0, -3, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawShards(ctx, field, web, t) {
  for (const shard of field.shards) {
    if (shard.kind === 'mote') drawMoteTether(ctx, shard, web);
    ctx.save();
    ctx.translate(shard.x, shard.y);
    ctx.rotate(shard.rot);
    ctx.beginPath();
    shard.verts.forEach((v, i) => {
      const r = shard.radius * v.scale;
      const x = Math.cos(v.angle) * r;
      const y = Math.sin(v.angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = shard.fillColor;
    ctx.fill();
    ctx.strokeStyle = shard.edgeColor;
    ctx.lineWidth = shard.kind === 'aegis' ? 4.5 : 2.4;
    ctx.stroke();
    // A facet line so the glass reads at thumbnail size.
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-shard.radius * 0.4, -shard.radius * 0.3);
    ctx.lineTo(shard.radius * 0.25, shard.radius * 0.35);
    ctx.stroke();
    if (shard.kind === 'aegis' && shard.hp < shard.maxHp) drawAegisCrack(ctx, shard);
    if (shard.kind === 'gilded') drawGildedSparkle(ctx, shard, t);
    if (shard.kind === 'mote') drawMoteCore(ctx, shard, t);
    ctx.restore();
  }
}

function drawAegisCrack(ctx, shard) {
  ctx.strokeStyle = 'rgba(20, 12, 4, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-shard.radius * 0.5, -shard.radius * 0.2);
  ctx.lineTo(-shard.radius * 0.1, shard.radius * 0.1);
  ctx.lineTo(-shard.radius * 0.3, shard.radius * 0.5);
  ctx.moveTo(-shard.radius * 0.1, shard.radius * 0.1);
  ctx.lineTo(shard.radius * 0.35, shard.radius * 0.3);
  ctx.stroke();
}

function drawGildedSparkle(ctx, shard, t) {
  const s = shard.radius * (0.5 + 0.14 * Math.sin(t * 5 + shard.x));
  ctx.strokeStyle = '#fff7d6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-s, 0);
  ctx.lineTo(s, 0);
  ctx.moveTo(0, -s);
  ctx.lineTo(0, s);
  ctx.stroke();
}

function drawMoteCore(ctx, shard, t) {
  const pulse = 0.7 + 0.3 * Math.sin(t * 7 + shard.y * 0.05);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(0, 0, 3.6 * pulse + 1.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawMoteTether(ctx, shard, web) {
  const index = web.nearestAnchorIndex(shard.x, shard.y);
  if (index < 0) return;
  const anchor = web.anchors[index];
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 89, 100, 0.4)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.moveTo(shard.x, shard.y);
  ctx.lineTo(anchor.x, anchor.y);
  ctx.stroke();
  ctx.restore();
}
