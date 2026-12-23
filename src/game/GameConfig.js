import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { GameScene } from './scenes/GameScene.js';

export function createGameConfig(parent) {
  return {
    type: Phaser.CANVAS,
    parent,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0f2042',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
      default: 'matter',
      matter: {
        gravity: { y: 1.15 },
        debug: false
      }
    },
    scene: [BootScene, MenuScene, GameScene]
  };
}
