import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { transitionToScene } from '../sceneFlow';
import { addHintPulse, spawnSceneHint, type SceneHintSpec } from '../ui/sceneHints';

type HomeNightTarget = 'HomeDeskScene' | 'BoardHomeScene' | 'SleepStubScene';

type HomeNightHotspot = {
  id: string;
  u: number;
  v: number;
  du: number;
  dv: number;
  target: HomeNightTarget;
};

const HOME_NIGHT_HINTS: SceneHintSpec[] = [
  { id: 'hint12', glyph: '▼', u: 0.309, v: 0.547, fontSize: 36 },
  { id: 'hint13', glyph: '▼', u: 0.76, v: 0.46, fontSize: 36 },
  { id: 'hint14', glyph: '?', u: 0.483, v: 0.371, fontSize: 36 },
];

/** hint14 ? → доска (boardhome) · hint12 → стол · hint13 + hit4 → сон */
const HOME_NIGHT_HOTSPOTS: HomeNightHotspot[] = [
  { id: 'hit1', u: 0.317, v: 0.632, du: 0.077, dv: 0.05, target: 'HomeDeskScene' },
  { id: 'hit2', u: 0.474, v: 0.398, du: 0.088, dv: 0.147, target: 'BoardHomeScene' },
  { id: 'hit4', u: 0.752, v: 0.574, du: 0.137, dv: 0.084, target: 'SleepStubScene' },
];

function texFracToScreen(
  bg: Phaser.GameObjects.Image,
  u: number,
  v: number,
): { x: number; y: number; sc: number } {
  const sc = Math.max(GAME_WIDTH / bg.width, GAME_HEIGHT / bg.height);
  const dx = (u - 0.5) * bg.width * sc;
  const dy = (v - 0.5) * bg.height * sc;
  return { x: GAME_WIDTH / 2 + dx, y: GAME_HEIGHT / 2 + dy, sc };
}

function spawnHint(scene: Phaser.Scene, bg: Phaser.GameObjects.Image, spec: SceneHintSpec): void {
  const t = spawnSceneHint(scene, bg, spec, 54);
  t.setAlpha(0);
  scene.tweens.add({ targets: t, alpha: 1, duration: 450, ease: 'Sine.easeOut' });
  if (spec.glyph === '▼') {
    addHintPulse(scene, t, 8, true);
  } else {
    addHintPulse(scene, t);
  }
}

export function setupHomeNightInteractions(
  scene: Phaser.Scene,
  bg: Phaser.GameObjects.Image,
): void {
  for (const spec of HOME_NIGHT_HINTS) {
    spawnHint(scene, bg, spec);
  }

  for (const hit of HOME_NIGHT_HOTSPOTS) {
    const { x, y, sc } = texFracToScreen(bg, hit.u, hit.v);
    const w = hit.du * 2 * bg.width * sc;
    const hh = hit.dv * 2 * bg.height * sc;

    scene.add
      .rectangle(x, y, w, hh, 0xffffff, 0)
      .setDepth(52)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => transitionToScene(scene, hit.target));
  }
}
