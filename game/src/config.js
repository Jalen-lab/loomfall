// LOOMFALL tuning table: the stage size, the palette and every balance
// number the other modules read, kept in one file so the game's feel can
// be retuned without hunting through the logic.

export const VIEW = { width: 1280, height: 720, loomY: 648, groundY: 684 };

export const PALETTE = {
  skyTop: '#070b26',
  skyMid: '#101a44',
  skyLow: '#1d2a5e',
  starDim: '#8fa3e8',
  starBright: '#e8eeff',
  spireFar: '#182256',
  spireNear: '#0a0f2c',
  loomWood: '#4a3566',
  loomGlow: '#ffd76a',
  thread: '#ffcf5c',
  threadHot: '#fff3c4',
  anchorRing: '#ffe9a3',
  heart: '#ff5d7a',
  heartEmpty: '#3c3550',
  ink: '#f4f1de',
  inkDim: '#aab3d6',
  danger: '#ff5964',
};

export const SHARD_KINDS = {
  drift:    { radius: 26, base: 10, fill: 'rgba(94, 234, 255, 0.30)',  edge: '#5eeaff', hp: 1, speed: 1.0 },
  splinter: { radius: 15, base: 16, fill: 'rgba(196, 160, 255, 0.34)', edge: '#c4a0ff', hp: 1, speed: 1.5 },
  aegis:    { radius: 34, base: 20, fill: 'rgba(255, 176, 92, 0.30)',  edge: '#ffb05c', hp: 2, speed: 0.78 },
  gilded:   { radius: 22, base: 50, fill: 'rgba(255, 215, 106, 0.40)', edge: '#ffd76a', hp: 1, speed: 0.95 },
  mote:     { radius: 13, base: 12, fill: 'rgba(255, 89, 100, 0.36)',  edge: '#ff5964', hp: 1, speed: 0.85 },
};

export const RULES = {
  maxAnchors: 4,
  loomHearts: 3,
  comboWindowSeconds: 2.5,
  comboMax: 8,
  dangerLineY: 486,
  loomSpan: { left: 440, right: 840 },
};

export function waveQuota(wave) {
  return 6 + 4 * wave;
}

export function waveFallSpeed(wave) {
  return 52 + 13 * wave;
}

export function waveSpawnGap(wave) {
  return Math.max(0.42, 1.15 - 0.09 * wave);
}

export function waveMix(wave) {
  const mix = [['drift', 10], ['splinter', 3]];
  if (wave >= 2) mix.push(['aegis', 2 + Math.floor(wave / 2)], ['gilded', 1]);
  if (wave >= 4) mix.push(['mote', 2]);
  return mix;
}
