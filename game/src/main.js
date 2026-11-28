import { SoundEngine } from './audio.js';
import { TurkeyEscapeGame } from './game.js';
import { InputController } from './input.js';
import { GameRenderer } from './renderer.js';

const canvas = document.getElementById('game-canvas');
const statusEl = document.getElementById('sr-status');

if (canvas instanceof HTMLCanvasElement) {
  const renderer = new GameRenderer(canvas);
  const input = new InputController(canvas);
  const sound = new SoundEngine();
  const game = new TurkeyEscapeGame(renderer, input, sound, statusEl);
  game.start();
}
