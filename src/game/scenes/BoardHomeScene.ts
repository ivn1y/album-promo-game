import Phaser from 'phaser';
import { mountSceneBackground } from '../sceneFlow';
import { setupBoardHomeBackToRoom } from './boardHomeStub';

/** boardhome.jpg — пока только просмотр; клик → HomeNightScene (кровать и т.д.). */
export class BoardHomeScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BoardHomeScene' });
  }

  preload(): void {
    if (!this.textures.exists('boardhome_bg')) {
      this.load.image('boardhome_bg', '/assets/scenes/level01/boardhome.jpg');
    }
  }

  create(): void {
    this.cameras.main.setAlpha(1);

    const bg = mountSceneBackground(this, 'boardhome_bg', 'Не загрузилась сцена boardhome');
    if (!bg) return;

    this.cameras.main.fadeIn(600, 0, 0, 0);
    this.cameras.main.once('camerafadeincomplete', () => {
      setupBoardHomeBackToRoom(this);
    });
  }
}
