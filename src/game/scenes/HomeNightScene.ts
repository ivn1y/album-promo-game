import Phaser from 'phaser';
import { mountSceneBackground } from '../sceneFlow';
import { setupHomeNightInteractions } from './homeNightInteractions';

/** Комната ночью (homenight) — стол, доска (?), кровать. */
export class HomeNightScene extends Phaser.Scene {
  constructor() {
    super({ key: 'HomeNightScene' });
  }

  preload(): void {
    if (!this.textures.exists('home_night_bg')) {
      this.load.image('home_night_bg', '/assets/scenes/level01/homenight.jpg');
    }
  }

  create(): void {
    this.cameras.main.setAlpha(1);

    const bg = mountSceneBackground(this, 'home_night_bg', 'Не загрузилась ночная сцена дома');
    if (!bg) return;

    this.cameras.main.fadeIn(800, 0, 0, 0);
    this.cameras.main.once('camerafadeincomplete', () => {
      setupHomeNightInteractions(this, bg);
    });
  }
}
