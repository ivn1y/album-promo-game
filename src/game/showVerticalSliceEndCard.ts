import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from './config';

const FONT = '"VT323", "Courier New", monospace';

type EndCardCopy = {
  title?: string;
  body?: string;
};

const DEFAULT_END_CARD: Required<EndCardCopy> = {
  title: 'Вступительная часть завершена.',
  body: 'Дальнейшие сцены появятся в следующих версиях.',
};

/** Общая заглушка «конец доступного сюжета». */
export function showVerticalSliceEndCard(scene: Phaser.Scene, copy?: EndCardCopy): void {
  scene.input.removeAllListeners();
  scene.input.keyboard?.removeAllListeners();

  const title = copy?.title ?? DEFAULT_END_CARD.title;
  const body = copy?.body ?? DEFAULT_END_CARD.body;

  scene.add
    .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH + 8, GAME_HEIGHT + 8, 0x000000)
    .setDepth(2000);

  scene.add
    .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, `${title}\n${body}`, {
      fontFamily: FONT,
      fontSize: '26px',
      color: '#7a7568',
      align: 'center',
      lineSpacing: 10,
      wordWrap: { width: GAME_WIDTH - 120 },
    })
    .setOrigin(0.5)
    .setDepth(2001);
}
