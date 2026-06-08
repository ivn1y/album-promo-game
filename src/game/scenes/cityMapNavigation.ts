import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';
import { transitionToScene } from '../sceneFlow';
import { addHintPulse, spawnSceneHint, type SceneHintSpec } from '../ui/sceneHints';

const FONT = '"VT323", "Courier New", monospace';

/** День 1: только карта 1 (площадь) и карта 2 (переулки). Карта 3 — не в первом уровне. */
export type CityMapId = 'Map2Scene' | 'MapView2Scene';
type NavTarget = CityMapId | 'DitchScene' | 'HomeNightScene';

type MapNavLink = {
  hint: SceneHintSpec;
  target: NavTarget;
  hotspot?: { u: number; v: number; du: number; dv: number };
};

type MapNavHotspot = {
  id: string;
  u: number;
  v: number;
  du: number;
  dv: number;
  target: NavTarget;
};

type MapSceneNav = {
  links?: MapNavLink[];
  hints?: SceneHintSpec[];
  hotspots?: MapNavHotspot[];
};

const DEFAULT_HOTSPOT_DU = 0.04;
const DEFAULT_HOTSPOT_DV = 0.05;

/** Карта 1 после миссии — hint2 → карта 2 */
const MAP2_SCENE_NAV: MapSceneNav = {
  links: [
    {
      hint: { id: 'hint2', glyph: '▼', u: 0.821, v: 0.876, fontSize: 36 },
      target: 'MapView2Scene',
      hotspot: { u: 0.821, v: 0.876, du: 0.04, dv: 0.05 },
    },
  ],
};

/** Карта 2 — hint7 ▼ → дом (hit4) → HomeNightScene (homenight.jpg) */
const MAP_VIEW2_NAV: MapSceneNav = {
  hints: [{ id: 'hint7', glyph: '▼', u: 0.474, v: 0.485, fontSize: 36 }],
  hotspots: [
    { id: 'hit4', u: 0.477, v: 0.55, du: 0.05, dv: 0.043, target: 'HomeNightScene' },
  ],
};

const MAP_NAV: Record<CityMapId, MapSceneNav> = {
  Map2Scene: MAP2_SCENE_NAV,
  MapView2Scene: MAP_VIEW2_NAV,
};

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

function spawnNavHotspot(
  scene: Phaser.Scene,
  bg: Phaser.GameObjects.Image,
  hit: MapNavHotspot,
  depth = 52,
): void {
  const { x, y, sc } = texFracToScreen(bg, hit.u, hit.v);
  const w = hit.du * 2 * bg.width * sc;
  const hh = hit.dv * 2 * bg.height * sc;

  scene.add
    .rectangle(x, y, w, hh, 0xffffff, 0)
    .setDepth(depth)
    .setInteractive({ useHandCursor: true })
    .on('pointerdown', () => {
      transitionToScene(scene, hit.target);
    });
}

function spawnNavLink(scene: Phaser.Scene, bg: Phaser.GameObjects.Image, link: MapNavLink): void {
  spawnHint(scene, bg, link.hint);

  const hs = link.hotspot ?? {
    u: link.hint.u,
    v: link.hint.v,
    du: DEFAULT_HOTSPOT_DU,
    dv: DEFAULT_HOTSPOT_DV,
  };
  spawnNavHotspot(scene, bg, {
    id: 'link',
    u: hs.u,
    v: hs.v,
    du: hs.du,
    dv: hs.dv,
    target: link.target,
  });
}

function hasNavigation(config: MapSceneNav): boolean {
  return (config.links?.length ?? 0) > 0 || (config.hotspots?.length ?? 0) > 0;
}

/** Стрелки и зоны перехода между картами 1 / 2 / 3. */
export function setupCityMapNavigation(
  scene: Phaser.Scene,
  bg: Phaser.GameObjects.Image,
  mapId: CityMapId,
): void {
  const config = MAP_NAV[mapId];

  if (!hasNavigation(config)) {
    scene.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 48, 'Навигация появится после расстановки стрелок и хитбоксов', {
        fontFamily: FONT,
        fontSize: '20px',
        color: '#8a8478',
        align: 'center',
        wordWrap: { width: GAME_WIDTH - 80 },
      })
      .setOrigin(0.5)
      .setDepth(60);
    return;
  }

  for (const link of config.links ?? []) {
    spawnNavLink(scene, bg, link);
  }

  for (const hint of config.hints ?? []) {
    spawnHint(scene, bg, hint);
  }

  const hotspots = [...(config.hotspots ?? [])];
  // Дом / приоритетные зоны — поверх остальных (не перекрывает hit5→карта1 и т.п.)
  const primary = hotspots.filter((h) => h.target === 'HomeNightScene');
  const other = hotspots.filter((h) => h.target !== 'HomeNightScene');
  for (const hit of other) {
    spawnNavHotspot(scene, bg, hit, 52);
  }
  for (const hit of primary) {
    spawnNavHotspot(scene, bg, hit, 56);
  }
}
