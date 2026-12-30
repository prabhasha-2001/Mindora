import Phaser from 'phaser';
import { MindoraPlayScene, type SceneCallbacks } from './MindoraPlayScene';

export function createMindoraGame(container: HTMLElement, callbacks: SceneCallbacks): Phaser.Game {
  const scene = new MindoraPlayScene(callbacks);

  return new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: 800,
    height: 460,
    transparent: false,
    backgroundColor: '#cfe9ff',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    input: {
      activePointers: 3,
      touch: {
        capture: true,
      },
    },
    scene: [scene],
  });
}
