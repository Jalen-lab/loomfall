// Short-lived dressing: glass sparks, shock rings, the two halves of a
// sliced shard tumbling away, and floating score text. Nothing here lasts
// longer than a second or touches the game's rules.

export class ParticleField {
  constructor(rng) {
    this.rng = rng;
    this.sparks = [];
    this.rings = [];
    this.floaters = [];
    this.halves = [];
  }

  clear() {
    this.sparks = [];
    this.rings = [];
    this.floaters = [];
    this.halves = [];
  }

  burst(x, y, color, count = 14, speed = 260) {
    for (let i = 0; i < count; i++) {
      const angle = this.rng.range(0, Math.PI * 2);
      const v = this.rng.range(speed * 0.25, speed);
      this.sparks.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 40,
        life: 0,
        maxLife: this.rng.range(0.3, 0.62),
        color,
      });
    }
  }

  ring(x, y, color, maxRadius = 74) {
    this.rings.push({ x, y, r: 6, maxRadius, life: 0, maxLife: 0.42, color });
  }

  floater(x, y, text, color, size = 26) {
    this.floaters.push({ x, y, text, color, size, life: 0, maxLife: 1.05 });
  }

  halvesFrom(shard, cutAngle) {
    for (const side of [-1, 1]) {
      this.halves.push({
        x: shard.x,
        y: shard.y,
        vx: Math.cos(cutAngle + Math.PI / 2) * side * this.rng.range(60, 130),
        vy: -this.rng.range(20, 90),
        rot: shard.rot,
        rotSpeed: side * this.rng.range(1.5, 3.4),
        radius: shard.radius,
        verts: shard.verts,
        arcFrom: side < 0 ? cutAngle : cutAngle + Math.PI,
        fill: shard.fillColor,
        edge: shard.edgeColor,
        life: 0,
        maxLife: 0.66,
      });
    }
  }

  update(dt) {
    const keep = (list, step) => list.filter((item) => {
      item.life += dt;
      step(item);
      return item.life < item.maxLife;
    });
    this.sparks = keep(this.sparks, (s) => {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 340 * dt;
    });
    this.rings = keep(this.rings, (r) => {
      r.r = r.maxRadius * (r.life / r.maxLife);
    });
    this.floaters = keep(this.floaters, (f) => {
      f.y -= 44 * dt;
    });
    this.halves = keep(this.halves, (h) => {
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.vy += 420 * dt;
      h.rot += h.rotSpeed * dt;
    });
  }

  draw(ctx) {
    for (const ring of this.rings) {
      const fade = 1 - ring.life / ring.maxLife;
      ctx.strokeStyle = ring.color;
      ctx.globalAlpha = fade * 0.8;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const half of this.halves) {
      const fade = 1 - half.life / half.maxLife;
      ctx.save();
      ctx.translate(half.x, half.y);
      ctx.rotate(half.rot);
      ctx.globalAlpha = fade;
      ctx.beginPath();
      const span = Math.PI * 0.94;
      for (let i = 0; i <= 4; i++) {
        const a = half.arcFrom + (span * i) / 4;
        const v = half.verts[i % half.verts.length];
        const r = half.radius * v.scale;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fillStyle = half.fill;
      ctx.fill();
      ctx.strokeStyle = half.edge;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.lineCap = 'round';
    for (const spark of this.sparks) {
      const fade = 1 - spark.life / spark.maxLife;
      ctx.strokeStyle = spark.color;
      ctx.globalAlpha = fade;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(spark.x, spark.y);
      ctx.lineTo(spark.x - spark.vx * 0.03, spark.y - spark.vy * 0.03);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const f of this.floaters) {
      const fade = f.life < 0.7 ? 1 : 1 - (f.life - 0.7) / (f.maxLife - 0.7);
      ctx.globalAlpha = Math.max(0, fade);
      ctx.font = `800 ${f.size}px "Trebuchet MS", Verdana, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }
}
