// The screen furniture an arcade cabinet is judged by: the score big at
// the top centre, the high score at the top right, the Loom's hearts at
// the top left, the wave number under the score, a combo meter while the
// streak is hot, and the thread-length readout that rides by the shuttle.

import { PALETTE, RULES, VIEW } from './config.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';

export function drawHearts(ctx, lives) {
  for (let i = 0; i < RULES.loomHearts; i++) {
    const x = 34 + i * 40;
    const y = 30;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = i < lives ? PALETTE.heart : PALETTE.heartEmpty;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.bezierCurveTo(-16, -4, -9, -16, 0, -7);
    ctx.bezierCurveTo(9, -16, 16, -4, 0, 10);
    ctx.fill();
    ctx.restore();
  }
  ctx.font = `700 13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText('LOOM', 14, 62);
}

export function drawScore(ctx, score, hi) {
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `800 46px ${FONT}`;
  ctx.fillText(String(score).padStart(6, '0'), VIEW.width / 2, 52);
  ctx.font = `700 15px ${FONT}`;
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText('SCORE', VIEW.width / 2, 74);
  ctx.textAlign = 'right';
  ctx.font = `800 24px ${FONT}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(String(hi).padStart(6, '0'), VIEW.width - 22, 40);
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = PALETTE.inkDim;
  ctx.fillText('HI-SCORE', VIEW.width - 22, 60);
}

export function drawWave(ctx, wave) {
  ctx.textAlign = 'center';
  ctx.font = `800 21px ${FONT}`;
  ctx.fillStyle = PALETTE.thread;
  ctx.fillText(`WAVE ${wave}`, VIEW.width / 2, 102);
}

export function drawCombo(ctx, multiplier, heat) {
  if (multiplier < 2) return;
  const width = 190;
  const x = VIEW.width / 2 - width / 2;
  const y = 116;
  ctx.textAlign = 'center';
  ctx.font = `800 24px ${FONT}`;
  ctx.fillStyle = PALETTE.threadHot;
  ctx.fillText(`COMBO x${multiplier}`, VIEW.width / 2, y + 2);
  ctx.fillStyle = 'rgba(255, 207, 92, 0.25)';
  ctx.fillRect(x, y + 10, width, 6);
  ctx.fillStyle = PALETTE.thread;
  ctx.fillRect(x, y + 10, width * Math.max(0, Math.min(1, heat)), 6);
}

export function drawThreadReadout(ctx, shuttle, totalLength) {
  ctx.font = `700 14px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.threadHot;
  const x = Math.min(VIEW.width - 118, shuttle.x + 18);
  const y = Math.max(96, shuttle.y - 14);
  ctx.fillText(`THREAD ${Math.round(totalLength)}`, x, y);
}

export function drawWaveBanner(ctx, wave, alpha) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.textAlign = 'center';
  ctx.font = `800 64px ${FONT}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(`WAVE ${wave}`, VIEW.width / 2, 330);
  ctx.font = `700 20px ${FONT}`;
  ctx.fillStyle = PALETTE.thread;
  ctx.fillText('the shards quicken — hold the Loom', VIEW.width / 2, 366);
  ctx.restore();
}

export function drawHud(ctx, view) {
  drawHearts(ctx, view.lives);
  drawScore(ctx, view.score, view.hi);
  drawWave(ctx, Math.max(1, view.wave));
  drawCombo(ctx, view.multiplier, view.comboHeat);
}
