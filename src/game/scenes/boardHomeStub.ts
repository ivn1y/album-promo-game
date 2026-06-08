import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { transitionToScene } from '../sceneFlow';

const FONT = '"VT323", "Courier New", monospace';

/** Временный выход с доски: любой клик → комната (homenight). Логику доски добавим позже. */
export function setupBoardHomeBackToRoom(scene: Phaser.Scene): void {
  const hint = scene.add
    .text(GAME_WIDTH / 2, GAME_HEIGHT - 28, 'клик — назад в комнату', {
      fontFamily: FONT,
      fontSize: '22px',
      color: '#5c564c',
    })
    .setOrigin(0.5)
    .setDepth(60)
    .setAlpha(0);

  scene.tweens.add({ targets: hint, alpha: 1, duration: 400, delay: 200 });

  scene.add
    .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0)
    .setDepth(55)
    .setInteractive({ useHandCursor: true })
    .once('pointerdown', () => {
      hint.destroy();
      transitionToScene(scene, 'HomeNightScene');
    });
}
