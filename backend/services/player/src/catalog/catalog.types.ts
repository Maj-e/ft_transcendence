import { ClassName } from "../entities/character.entity";

export enum CatalogType {
  TALENT = "talent",
  SPELL = "spell",
  WEAPON = "weapon",
  ITEM = "item",
  CHARACTERCLASS = "characterClass",
}

export type CatalogClass = ClassName | "any";

export interface CatalogElement {
  id: string;
  type: CatalogType;
  className: CatalogClass;
  cost: number;
  name: string;
  description?: string;
  raw: Record<string, unknown>;
}

export interface CatalogQuery {
  type?: CatalogType;
  className?: ClassName;
}

export interface CharacterProgressionSnapshot {
  characterId: string;
  className: ClassName;
  customizationPoints: {
    current: number;
    max: number;
  };
  owned: {
    talents: string[];
    spells: string[];
    inventory: string[];
  };
  equipped: {
    talents: string[];
    spells: string[];
    weapons: string[];
    items: string[];
    potion: string | null;
  };
}

export interface CharacterStatBreakdown {
  characterId: string;
  className: ClassName;
  stats: Record<string, { base: number; mods: number; total: number }>;
  flat: Record<string, number>;
  sources: {
    passiveTalents: string[];
    equipped: string[];
  };
}

export interface CharacterSingleStatBreakdown {
  characterId: string;
  className: ClassName;
  stat: string;
  base: number;
  mods: number;
  total: number;
  flat: Record<string, number>;
  sources: {
    passiveTalents: string[];
    equipped: string[];
  };
}

export interface CharacterNameResponse {
  characterName: string;
}

export interface CharacterClassBaseStats {
  className: ClassName;
  stats: {
    str: number;
    dex: number;
    int: number;
    con: number;
    melee: number;
    ranged: number;
    magic: number;
  };
  maxHP: number;
  magicPoints: number;
}
