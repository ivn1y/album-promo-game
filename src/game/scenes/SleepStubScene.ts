import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';

/** Заглушка сна — только чёрный экран, без переходов дальше. */
export class SleepStubScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SleepStubScene' });
  }

  create(): void {
    this.cameras.main.setBackgroundColor(0x000000);
    this.cameras.main.setAlpha(1);

    this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH + 4, GAME_HEIGHT + 4, 0x000000)
      .setDepth(0);
  }
}
