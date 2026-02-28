import { ClassName } from "../entities/character.entity";

export enum CatalogType {
  TALENT = "talent",
  SPELL = "spell",
  WEAPON = "weapon",
  ITEM = "item",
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
  level: number;
  experience: number;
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
