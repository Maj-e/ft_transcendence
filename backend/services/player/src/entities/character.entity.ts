// backend/services/player/src/entities/character.entity.ts
//
// Entidad Character — mapea estrictamente el diseño del Game Designer.
// Stats base, skills, stats derivados y progresión (jsonb).

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  Unique,
} from "typeorm";

// ─── Enum de clases (coincide con game-logic) ──────────────────────────────

export enum ClassName {
  FIGHTER = "fighter",
  MAGE = "mage",
  ROGUE = "rogue",
  RANGER = "ranger",
  BARBARIAN = "barbarian",
}

// ─── Valores iniciales por clase (extraídos de game-logic) ─────────────────

export const CLASS_DEFAULTS: Record<
  ClassName,
  { str: number; dex: number; int: number; con: number; melee: number; ranged: number; magic: number }
> = {
  [ClassName.FIGHTER]:   { str: 7, dex: 5, int: 4, con: 7, melee: 2, ranged: 0, magic: 0 },
  [ClassName.MAGE]:      { str: 3, dex: 4, int: 8, con: 4, melee: 0, ranged: 0, magic: 3 },
  [ClassName.ROGUE]:     { str: 5, dex: 8, int: 5, con: 4, melee: 1, ranged: 1, magic: 0 },
  [ClassName.RANGER]:    { str: 5, dex: 7, int: 5, con: 5, melee: 0, ranged: 2, magic: 0 },
  [ClassName.BARBARIAN]: { str: 9, dex: 4, int: 3, con: 8, melee: 2, ranged: 0, magic: 0 },
};

// ─── Entidad Character ─────────────────────────────────────────────────────

@Entity("characters")
@Unique("UQ_user_class", ["userId", "className"])
export class CharacterEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  // Referencia lógica al Account (no FK real — DB separada)
  // Un usuario puede tener hasta 5 characters (uno por clase)
  @Index()
  @Column({ type: "uuid" })
  userId!: string;

  @Column({ type: "varchar", length: 50 })
  name!: string;

  // ── Clase ──

  @Column({ type: "enum", enum: ClassName, default: ClassName.FIGHTER })
  className!: ClassName;

  // ── Stats Base (integers) ──

  @Column({ type: "int", default: 5 })
  str!: number;

  @Column({ type: "int", default: 5 })
  dex!: number;

  @Column({ type: "int", default: 5 })
  int!: number;

  @Column({ type: "int", default: 5 })
  con!: number;

  // ── Skills (integers) ──

  @Column({ type: "int", default: 0 })
  melee!: number;

  @Column({ type: "int", default: 0 })
  ranged!: number;

  @Column({ type: "int", default: 0 })
  magic!: number;

  // ── Stats Derivados ──

  @Column({ type: "int", default: 25 })
  maxHP!: number;

  @Column({ type: "int", default: 25 })
  currentHP!: number;

  @Column({ type: "int", default: 10 })
  magicPoints!: number;

  // ── Progresión (jsonb para flexibilidad) ──

  @Column({ type: "jsonb", default: [] })
  talents!: string[];

  @Column({ type: "jsonb", default: [] })
  inventory!: string[];

  @Column({ type: "jsonb", default: [] })
  spells!: string[];

  // ── Timestamps ──

  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updatedAt!: Date;
}
