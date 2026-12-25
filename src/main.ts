import Phaser from 'phaser';
import './style.css';
import { M1TestScene } from './scenes/M1TestScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'phaser-root',
  width: 480,
  height: 270,
  pixelArt: true,
  roundPixels: true,
  antialias: false,
  backgroundColor: '#14101c',
  fps: {
    target: 60,
    forceSetTimeOut: false
  },
  scale: {
    mode: Phaser.Scale.NONE,
    width: 480,
    height: 270
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  scene: [M1TestScene]
};

window.addEventListener('DOMContentLoaded', () => {
  new Phaser.Game(config);
});
