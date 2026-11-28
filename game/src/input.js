export class InputController {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.justPressed = new Set();
    this.pointerX = 640;
    this.pointerY = 360;
    this.pointerDown = false;
    this.clickQueue = [];

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }
      if (!this.keys.has(code)) {
        this.justPressed.add(code);
      }
      this.keys.add(code);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    canvas.addEventListener('pointermove', (e) => {
      const pt = this.toCanvasCoords(e);
      this.pointerX = pt.x;
      this.pointerY = pt.y;
    });

    canvas.addEventListener('pointerdown', (e) => {
      const pt = this.toCanvasCoords(e);
      this.pointerX = pt.x;
      this.pointerY = pt.y;
      this.pointerDown = true;
      this.clickQueue.push(pt);
    });

    window.addEventListener('pointerup', () => {
      this.pointerDown = false;
    });
  }

  toCanvasCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * this.canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * this.canvas.height,
    };
  }

  isDown(codes) {
    for (let i = 0; i < codes.length; i++) {
      if (this.keys.has(codes[i])) return true;
    }
    return false;
  }

  wasPressed(codes) {
    for (let i = 0; i < codes.length; i++) {
      if (this.justPressed.has(codes[i])) return true;
    }
    return false;
  }

  consumeClicks() {
    const out = this.clickQueue;
    this.clickQueue = [];
    return out;
  }

  endFrame() {
    this.justPressed.clear();
  }
}
