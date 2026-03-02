/**
 * useSound.ts — Lightweight game sound system.
 *
 * Maps game events to .ogg sound files from the kenney sound packs.
 * Uses an HTMLAudioElement pool to allow simultaneous playback and
 * prevent pops from rapid replay.
 *
 * Sound categories:
 *   walk       — RPG footsteps
 *   meleeHit   — metal impact (heavy)
 *   rangedHit  — generic light impact
 *   meleeMiss  — whoosh / soft impact
 *   rangedMiss — whoosh / soft impact
 *   spellCast  — glass heavy (magical shatter)
 *   heal       — bell heavy (chime)
 *   buff       — bong (interface)
 *   debuff     — error (interface)
 *   death      — impact plate heavy
 *   turnStart  — confirmation (interface)
 *   uiClick    — click (interface)
 *   weaponSwap — draw knife (RPG)
 *   selectUnit — select (interface)
 *   endTurn    — switch (interface)
 *   initiative — scroll (interface)
 *   miss       — soft medium impact
 *   areaSpell  — mining impact (explosion-ish)
 */

/* ────────────────────────────────────────────
 * Vite-resolved sound file URLs.
 * import.meta.glob with ?url gives us the exact dev/production URL
 * for every .ogg file, so we never have to guess the base path.
 * ──────────────────────────────────────────── */

/* Vite type augmentation so TS recognises import.meta.glob */
declare global {
  interface ImportMeta {
    glob<T = unknown>(
      pattern: string,
      opts?: { eager?: boolean; query?: string; import?: string },
    ): Record<string, T>;
  }
}

const _soundModules: Record<string, string> = import.meta.glob(
  './sounds/**/*.ogg',
  { eager: true, query: '?url', import: 'default' },
);

/** Lookup: relative key (e.g. "kenney_rpg-audio/Audio/footstep00.ogg") → resolved URL */
const SOUND_URLS: Record<string, string> = {};
for (const [key, url] of Object.entries(_soundModules)) {
  // key is like "./sounds/kenney_rpg-audio/Audio/footstep00.ogg"
  SOUND_URLS[key.replace('./sounds/', '')] = url as string;
}

/* Paths used as keys in EVENT_FILES (must match the keys above) */
const IMPACT  = 'kenney_impact-sounds/Audio/';
const RPG     = 'kenney_rpg-audio/Audio/';
const UI      = 'kenney_interface-sounds/Audio/';

/** Each event maps to an array of files (random pick for variety). */
const EVENT_FILES: Record<string, string[]> = {
  walk: [
    `${RPG}footstep00.ogg`, `${RPG}footstep01.ogg`, `${RPG}footstep02.ogg`,
    `${RPG}footstep03.ogg`, `${RPG}footstep04.ogg`,
  ],
  meleeHit: [
    `${IMPACT}impactMetal_heavy_000.ogg`, `${IMPACT}impactMetal_heavy_001.ogg`,
    `${IMPACT}impactMetal_heavy_002.ogg`, `${IMPACT}impactMetal_heavy_003.ogg`,
  ],
  rangedHit: [
    `${IMPACT}impactGeneric_light_000.ogg`, `${IMPACT}impactGeneric_light_001.ogg`,
    `${IMPACT}impactGeneric_light_002.ogg`, `${IMPACT}impactGeneric_light_003.ogg`,
  ],
  meleeMiss: [
    `${IMPACT}impactSoft_medium_000.ogg`, `${IMPACT}impactSoft_medium_001.ogg`,
    `${IMPACT}impactSoft_medium_002.ogg`,
  ],
  rangedMiss: [
    `${IMPACT}impactSoft_medium_003.ogg`, `${IMPACT}impactSoft_medium_004.ogg`,
  ],
  spellCast: [
    `${IMPACT}impactGlass_heavy_000.ogg`, `${IMPACT}impactGlass_heavy_001.ogg`,
    `${IMPACT}impactGlass_heavy_002.ogg`, `${IMPACT}impactGlass_heavy_003.ogg`,
  ],
  heal: [
    `${IMPACT}impactBell_heavy_000.ogg`, `${IMPACT}impactBell_heavy_001.ogg`,
    `${IMPACT}impactBell_heavy_002.ogg`,
  ],
  buff: [
    `${UI}bong_001.ogg`,
  ],
  debuff: [
    `${UI}error_004.ogg`, `${UI}error_005.ogg`,
  ],
  death: [
    `${IMPACT}impactPlate_heavy_000.ogg`, `${IMPACT}impactPlate_heavy_001.ogg`,
    `${IMPACT}impactPlate_heavy_002.ogg`,
  ],
  turnStart: [
    `${UI}confirmation_001.ogg`, `${UI}confirmation_002.ogg`,
  ],
  uiClick: [
    `${UI}click_002.ogg`, `${UI}click_003.ogg`,
  ],
  weaponSwap: [
    `${RPG}drawKnife1.ogg`, `${RPG}drawKnife2.ogg`, `${RPG}drawKnife3.ogg`,
  ],
  selectUnit: [
    `${UI}select_003.ogg`, `${UI}select_004.ogg`,
  ],
  endTurn: [
    `${UI}switch_002.ogg`, `${UI}switch_003.ogg`,
  ],
  initiative: [
    `${UI}scroll_001.ogg`, `${UI}scroll_002.ogg`,
  ],
  areaSpell: [
    `${IMPACT}impactMining_000.ogg`, `${IMPACT}impactMining_001.ogg`,
    `${IMPACT}impactMining_002.ogg`,
  ],
  chop: [
    `${RPG}chop.ogg`,
  ],
};

/* ────────────────────────────────────────────
 * Audio pool to allow overlapping playback
 * ──────────────────────────────────────────── */
const POOL_SIZE = 6;
const audioPool: HTMLAudioElement[] = [];
let poolIndex = 0;

function getAudio(): HTMLAudioElement {
  if (audioPool.length < POOL_SIZE) {
    const a = new Audio();
    audioPool.push(a);
    return a;
  }
  const a = audioPool[poolIndex % POOL_SIZE];
  poolIndex++;
  return a;
}

/* ────────────────────────────────────────────
 * Public API
 * ──────────────────────────────────────────── */

export type SoundEvent = keyof typeof EVENT_FILES;

/** Volume 0-1 for all game sounds. */
let masterVolume = 0.35;
let sfxMuted = false;

export function setMasterVolume(v: number) {
  masterVolume = Math.max(0, Math.min(1, v));
}

export function getMasterVolume(): number {
  return masterVolume;
}

export function getSfxMuted(): boolean {
  return sfxMuted;
}

export function toggleSfxMute(): boolean {
  sfxMuted = !sfxMuted;
  return sfxMuted;
}

/** Play a random variant for the given event. Returns immediately. */
export function playSound(event: SoundEvent, volumeOverride?: number) {
  if (sfxMuted) return;
  const files = EVENT_FILES[event];
  if (!files || files.length === 0) return;

  const file = files[Math.floor(Math.random() * files.length)];
  const url = SOUND_URLS[file];
  if (!url) {
    console.warn(`[SFX] Sound file not resolved by Vite: ${file}`);
    return;
  }

  try {
    const audio = getAudio();
    /* Reset: pause + reassign src avoids "play() interrupted by pause()" errors
     * by letting the browser abort the previous load rather than the play promise. */
    audio.src = '';              // abort any pending load/play
    audio.src = url;
    audio.volume = volumeOverride ?? masterVolume;
    audio.currentTime = 0;
    audio.play().catch(() => {
      /* Swallow all play() errors — autoplay blocks, interrupted loads, etc.
       * These are expected when sounds fire rapidly. */
    });
  } catch (e) {
    console.warn('[SFX] Error creating sound:', e);
  }
}

/** Convenience: play walk step sound. */
export const playSoundWalk = () => playSound('walk', 0.2);
export const playSoundMeleeHit = () => playSound('meleeHit');
export const playSoundRangedHit = () => playSound('rangedHit');
export const playSoundMiss = () => playSound('meleeMiss', 0.25);
export const playSoundSpell = () => playSound('spellCast');
export const playSoundHeal = () => playSound('heal');
export const playSoundDeath = () => playSound('death', 0.5);
export const playSoundTurnStart = () => playSound('turnStart', 0.25);
export const playSoundClick = () => playSound('uiClick', 0.3);
export const playSoundWeaponSwap = () => playSound('weaponSwap', 0.3);
export const playSoundSelect = () => playSound('selectUnit', 0.25);
export const playSoundEndTurn = () => playSound('endTurn', 0.2);
export const playSoundInitiative = () => playSound('initiative', 0.3);
export const playSoundArea = () => playSound('areaSpell', 0.45);
export const playSoundBuff = () => playSound('buff', 0.3);
export const playSoundDebuff = () => playSound('debuff', 0.3);
