// Pointer and keyboard state for one frame at a time: the shuttle follows
// the pointer, a click or the space bar asks to plant an anchor, and the
// letter keys are read as one-frame presses by the scene that owns them.

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.x = 640;
    this.y = 300;
    this.plantQueue = 0;
    this.pressed = new Set();
    canvas.addEventListener('pointermove', (event) => this.trackPointer(event));
    canvas.addEventListener('pointerdown', (event) => {
      this.trackPointer(event);
      this.plantQueue += 1;
    });
    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this.pressed.add(event.code);
      if (event.code === 'Space') {
        this.plantQueue += 1;
        event.preventDefault();
      }
    });
  }

  trackPointer(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.x = (event.clientX - rect.left) * (this.canvas.width / rect.width);
    this.y = (event.clientY - rect.top) * (this.canvas.height / rect.height);
  }

  takePlants() {
    const count = this.plantQueue;
    this.plantQueue = 0;
    return count;
  }

  wasPressed(code) {
    return this.pressed.has(code);
  }

  endFrame() {
    this.pressed.clear();
  }
}
