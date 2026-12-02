// The wave director: it owns the quota for the current wave, the pause
// between spawns, the WAVE banner between rounds, and the moment one wave
// hands over to the next. It never touches a shard itself.

import { waveQuota, waveSpawnGap } from './config.js';

export class WaveDirector {
  constructor() {
    this.wave = 0;
    this.quota = 0;
    this.spawned = 0;
    this.resolved = 0;
    this.phase = 'idle';
    this.bannerT = 0;
    this.gapT = 0;
  }

  startNext() {
    this.wave += 1;
    this.quota = waveQuota(this.wave);
    this.spawned = 0;
    this.resolved = 0;
    this.phase = 'banner';
    this.bannerT = 1.6;
    this.gapT = 0;
  }

  noteSpawned() {
    this.spawned += 1;
    this.gapT = waveSpawnGap(this.wave);
  }

  noteResolved() {
    this.resolved += 1;
  }

  get cleared() {
    return this.phase === 'active' && this.spawned >= this.quota && this.resolved >= this.quota;
  }

  // Returns true on the frames where a new shard should enter.
  update(dt) {
    if (this.phase === 'banner') {
      this.bannerT -= dt;
      if (this.bannerT <= 0) this.phase = 'active';
      return false;
    }
    if (this.phase !== 'active') return false;
    if (this.spawned >= this.quota) return false;
    this.gapT -= dt;
    return this.gapT <= 0;
  }
}
