/**
 * weaponLoader.ts — Weapon model definitions, loading, and bone attachment.
 *
 * Extracted from PlayerMesh.tsx for modularity.
 * Contains the GLTF weapon asset catalog and the logic to load
 * weapon models and attach them to character hand bones.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { CharacterClass } from './types';

/* ──────────────────────────────────────────────
 * Default weapon ID per class
 * ────────────────────────────────────────────── */

export const CLASS_DEFAULT_WEAPON: Record<CharacterClass, string> = {
  fighter:   'we01', // 1-hand sword
  ranger:    'we03', // bow
  mage:      'we05', // staff
  rogue:     'we04', // dagger
  barbarian: 'we06_large', // 2-hand axe (Large rig variant)
};

/* ──────────────────────────────────────────────
 * Weapon definition type + catalog
 * ────────────────────────────────────────────── */

export interface WeaponDef {
  url: string;
  /** Scale applied to the loaded GLTF scene. */
  scale: number;
  /** Position offset relative to the hand bone. */
  position: [number, number, number];
  /** Euler rotation (x, y, z) in radians. */
  rotation: [number, number, number];
}

export const WEAPON_DEFS: Record<string, WeaponDef> = {
  we01: { /* 1-hand sword */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/sword_1handed.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.2, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we02: { /* 2-hand sword */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/sword_2handed.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.2, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we03: { /* bow */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/bow_withString.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.2, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we04: { /* dagger */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/dagger.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.2, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we05: { /* staff */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/staff.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.2, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we06: { /* 2-hand axe */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/axe_2handed.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.05, 0], rotation: [Math.PI / 2, 0, 0],
  },
  we07: { /* long bow */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/bow_withString.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.2, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we08: { /* precision bow → crossbow */
    url: new URL('./KayKit_Adventurers_2.0_FREE/Assets/gltf/crossbow_1handed.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.2, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we06_large: { /* 2-hand axe — Large rig variant (EXTRA pack, for Barbarian_Large) */
    url: new URL('./KayKit_Adventurers_2.0_EXTRA/Assets/gltf/axe_2handed_Large.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.5, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we09: { /* war hammer — barbarian, reuses Large axe (no hammer model in KayKit) */
    url: new URL('./KayKit_Adventurers_2.0_EXTRA/Assets/gltf/axe_2handed_Large.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.5, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we10: { /* steel longsword — fighter 1-hand */
    url: new URL('./KayKit_Adventurers_2.0_EXTRA/Assets/gltf/sword_1handed.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.2, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we11: { /* shadow blade — rogue thrown dagger */
    url: new URL('./KayKit_Adventurers_2.0_EXTRA/Assets/gltf/dagger.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.2, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we12: { /* battle axe — barbarian Large 2-hand */
    url: new URL('./KayKit_Adventurers_2.0_EXTRA/Assets/gltf/axe_2handed_Large.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.5, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we13: { /* arcane staff — mage (druid staff for visual variety) */
    url: new URL('./KayKit_Adventurers_2.0_EXTRA/Assets/gltf/druid_staff.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.2, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we14: { /* runic sword — fighter 1-hand (color variant) */
    url: new URL('./KayKit_Adventurers_2.0_EXTRA/Assets/gltf/sword_2handed_color.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.2, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we15: { /* hunter's bow — ranger long bow */
    url: new URL('./KayKit_Adventurers_2.0_EXTRA/Assets/gltf/bow_withString.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.2, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we16: { /* warlord greataxe — barbarian Large 2-hand axe */
    url: new URL('./KayKit_Adventurers_2.0_EXTRA/Assets/gltf/axe_2handed_Large.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.5, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
  we17: { /* grand arcane staff — mage (EXTRA staff) */
    url: new URL('./KayKit_Adventurers_2.0_EXTRA/Assets/gltf/staff.gltf', import.meta.url).href,
    scale: 1, position: [0, 0.2, 0], rotation: [Math.PI / 2, Math.PI / 2, 0],
  },
};

/* ──────────────────────────────────────────────
 * Name-to-ID mapping
 * ────────────────────────────────────────────── */

const WEAPON_NAME_TO_ID: Record<string, string> = {
  one_handed_sword:     'we01',
  two_handed_sword:     'we02',
  bow:                  'we03',
  dagger:               'we04',
  staff:                'we05',
  two_handed_axe:       'we06',
  two_handed_axe_large: 'we06_large',
  long_bow:             'we07',
  precision_bow:        'we08',
  precission_bow:       'we08', // typo variant from weapons.json
  war_hammer:           'we09',
  steel_longsword:      'we10',
  shadow_blade:         'we11',
  battle_axe:           'we12',
  arcane_staff:         'we13',
  runic_sword:          'we14',
  hunters_bow:          'we15',
  warlord_greataxe:     'we16',
  grand_arcane_staff:   'we17',
};

/** Resolve any weapon identifier (we0X or text name) to a valid WEAPON_DEFS key. */
export function resolveWeaponDefId(rawId: string | null, classType: CharacterClass): string {
  if (!rawId) return CLASS_DEFAULT_WEAPON[classType];
  /* For barbarian, always prefer the Large rig weapon variant */
  if (classType === 'barbarian') {
    if (rawId === 'we06' || rawId === 'two_handed_axe') return 'we06_large';
  }
  if (WEAPON_DEFS[rawId]) return rawId;
  if (WEAPON_NAME_TO_ID[rawId]) return WEAPON_NAME_TO_ID[rawId];
  console.warn(`[weaponLoader] Unknown weapon id "${rawId}", using class default`);
  return CLASS_DEFAULT_WEAPON[classType];
}

/* ──────────────────────────────────────────────
 * GLTF loading + bone attachment
 * ────────────────────────────────────────────── */

/** Shared GLTFLoader instance + GLTF scene cache to avoid redundant loads. */
const gltfLoader = new GLTFLoader();
const weaponCache: Record<string, THREE.Group> = {};

/**
 * Load a weapon GLTF and attach it to the given bone.
 * Returns a cleanup function to remove the weapon.
 */
export function attachWeaponToBone(
  bone: THREE.Object3D,
  weaponId: string | null,
  classType: CharacterClass,
): (() => void) | undefined {
  const id = resolveWeaponDefId(weaponId, classType);
  const def = WEAPON_DEFS[id] ?? WEAPON_DEFS[CLASS_DEFAULT_WEAPON[classType]];
  if ((import.meta as any).env?.DEV) console.debug(`[weaponLoader] attachWeaponToBone class=${classType} rawId=${weaponId} resolvedId=${id} defUrl=${def?.url?.slice(-30)}`);
  if (!def) return undefined;

  let cancelled = false;
  const placeholder = new THREE.Group();
  placeholder.name = '__weapon__';
  bone.add(placeholder);

  const applyModel = (cachedScene: THREE.Group) => {
    if (cancelled) return;
    const clone = cachedScene.clone(true);
    clone.scale.set(def.scale, def.scale, def.scale);
    clone.position.set(...def.position);
    clone.rotation.set(...def.rotation);
    placeholder.add(clone);
  };

  if (weaponCache[def.url]) {
    applyModel(weaponCache[def.url]);
  } else {
    gltfLoader.load(
      def.url,
      (gltf) => {
        weaponCache[def.url] = gltf.scene;
        applyModel(gltf.scene);
      },
      undefined,
      (err) => console.warn(`[weaponLoader] Failed to load weapon ${id}:`, err),
    );
  }

  return () => {
    cancelled = true;
    bone.remove(placeholder);
  };
}
