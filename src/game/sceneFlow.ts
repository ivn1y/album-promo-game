import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from './config';
import { enableDebugPositionPicker } from './devDebugPos';
import { enableDebugHintPicker } from './devDebugHints';

const FONT = '"VT323", "Courier New", monospace';

export function transitionToScene(scene: Phaser.Scene, nextKey: string, fadeMs = 900): void {
  scene.cameras.main.fadeOut(fadeMs, 0, 0, 0);
  scene.cameras.main.once('camerafadeoutcomplete', () => {
    scene.scene.start(nextKey);
    const next = scene.scene.get(nextKey);
    if (next) {
      next.cameras.main.setAlpha(1);
    }
  });
}

/** Полноэкранный клик после диалога — переход к следующему шагу. */
export function waitForContinue(scene: Phaser.Scene, onContinue: () => void): void {
  const hint = scene.add
    .text(GAME_WIDTH / 2, GAME_HEIGHT - 28, 'клик — дальше', {
      fontFamily: FONT,
      fontSize: '22px',
      color: '#5c564c',
    })
    .setOrigin(0.5)
    .setDepth(60)
    .setAlpha(0);

  scene.tweens.add({ targets: hint, alpha: 1, duration: 400, delay: 200 });

  const hit = scene.add
    .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0)
    .setDepth(55)
    .setInteractive({ useHandCursor: true });

  hit.once('pointerdown', () => {
    hint.destroy();
    hit.destroy();
    onContinue();
  });
}

/** Фон сцены + dev-пикеры; null если текстура не загрузилась. */
export function mountSceneBackground(
  scene: Phaser.Scene,
  textureKey: string,
  missingLabel: string,
): Phaser.GameObjects.Image | null {
  scene.cameras.main.setBackgroundColor(0x000000);

  if (!scene.textures.exists(textureKey)) {
    scene.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, missingLabel, {
        fontFamily: FONT,
        fontSize: '28px',
        color: '#888888',
      })
      .setOrigin(0.5);
    return null;
  }

  const bg = scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, textureKey);
  const sc = Math.max(GAME_WIDTH / bg.width, GAME_HEIGHT / bg.height);
  bg.setScale(sc).setDepth(0);
  enableDebugPositionPicker(scene, bg);
  enableDebugHintPicker(scene, bg);
  return bg;
}
