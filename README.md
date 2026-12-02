# loomfall

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Jalen-lab/loomfall/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Jalen-lab/loomfall/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

LOOMFALL is a thread-weaving arcade game played above a starlit spire. Glass shards rain down the night sky; your golden thread — stretched between anchors you plant with clicks and the shuttle you steer with the mouse — slices any shard that crosses it. Guard the Loom at the bottom of the screen: three shards landing on it end the run.

The scoring pays for risk. Every slice feeds a combo multiplier that climbs to ×8 inside a short window; a slice in the lowest quarter of the sky pays double, and the longer the thread segment that makes the cut, the more it earns. Five shard kinds keep the waves honest: common drift shards, small fast splinters, armored aegis shards that crack once before they break, rare gilded shards worth a fat bonus, and — from wave 4 — motes that drift toward your nearest anchor to snap it. Waves grow quotas, speed and spawn pace while your web, combo and lives carry over.

Everything on screen is drawn by the game's own code: a deep indigo sky with a parallax starfield, the silhouetted spire ridge, the glowing warp beam of the Loom, and shards as bright glassy polygons with white slice flashes. The source is one job per file — config, seeded random, input, synth audio, thread geometry, shards, particles, the wave director, HUD, renderer, scenes and the boot loop — so the whole design reads at a glance.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
```

Move the mouse to steer the shuttle, click (or press Space) to plant an anchor — at most four, the oldest dissolves past that. Enter starts and instantly restarts, P pauses, M mutes, R restarts from the game-over screen. No build step and no network: `game/` is plain static files, and `node main.ts` hands the game and its screenshots in as the entry dossier.

---

<sub>Entered on [make.fun](https://make.fun/?ref=c60tagm5&utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
