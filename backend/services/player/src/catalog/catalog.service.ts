import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { ClassName } from "../entities/character.entity";
import { CatalogElement, CatalogQuery, CatalogType } from "./catalog.types";

type TalentsJson = Record<string, Array<Record<string, unknown>>>;
type SpellsJson = Array<Record<string, unknown>>;
type DictionaryJson = Record<string, Record<string, unknown>>;

@Injectable()
export class CatalogService {
  private readonly logger = new Logger(CatalogService.name);
  private readonly elements: CatalogElement[] = [];
  private readonly byTypeAndId = new Map<string, CatalogElement>();

  constructor() {
    this.loadCatalog();
  }

  list(query: CatalogQuery = {}): CatalogElement[] {
    return this.elements.filter((element) => {
      if (query.type && element.type !== query.type) return false;
      if (query.className && element.className !== "any" && element.className !== query.className) {
        return false;
      }
      return true;
    });
  }

  get(type: CatalogType, id: string): CatalogElement {
    const key = this.toKey(type, id);
    const element = this.byTypeAndId.get(key);
    if (!element) {
      throw new NotFoundException(`Catalog element ${type}:${id} not found`);
    }
    return element;
  }

  validateCompatibility(element: CatalogElement, className: ClassName): boolean {
    return element.className === "any" || element.className === className;
  }

  /**
   * Reload catalog from disk (e.g., after updating JSON files).
   * Exposed via endpoint for dev/admin use.
   */
  reloadCatalog(): void {
    this.loadCatalog();
  }

  private loadCatalog(): void {
    const dataDir = this.resolveDataDirectory();
    const talents = this.readJsonFile<TalentsJson>(join(dataDir, "talents.json"));
    const spells = this.readJsonFile<SpellsJson>(join(dataDir, "spells.json"));
    const weapons = this.readJsonFile<DictionaryJson>(join(dataDir, "weapons.json"));
    const items = this.readJsonFile<DictionaryJson>(join(dataDir, "items.json"));

    const collected: CatalogElement[] = [];
    collected.push(...this.mapTalents(talents));
    collected.push(...this.mapSpells(spells));
    collected.push(...this.mapDictionary(weapons, CatalogType.WEAPON));
    collected.push(...this.mapDictionary(items, CatalogType.ITEM));

    this.elements.length = 0;
    this.byTypeAndId.clear();

    for (const element of collected) {
      this.elements.push(element);
      this.byTypeAndId.set(this.toKey(element.type, element.id), element);
    }

    this.logger.log(
      `Loaded catalog with ${this.elements.length} elements (talent/spell/weapon/item)`,
    );
  }

  private resolveDataDirectory(): string {
    const envDir = process.env.GAME_LOGIC_DATA_DIR;
    const candidates = [
      envDir,
      join(process.cwd(), "node_modules", "@game", "logic", "data"),
      join(process.cwd(), "..", "..", "game-logic", "data"),
      join(process.cwd(), "backend", "game-logic", "data"),
    ].filter((p): p is string => Boolean(p));

    for (const candidate of candidates) {
      if (existsSync(join(candidate, "items.json"))) {
        return candidate;
      }
    }

    throw new Error(
      "Unable to locate game catalog data. Set GAME_LOGIC_DATA_DIR or mount @game/logic/data",
    );
  }

  private readJsonFile<T>(path: string): T {
    const raw = readFileSync(path, "utf8");
    return JSON.parse(raw) as T;
  }

  private mapTalents(data: TalentsJson): CatalogElement[] {
    const elements: CatalogElement[] = [];

    for (const [className, talents] of Object.entries(data)) {
      for (const talent of talents) {
        const id = String((talent.talentId ?? talent.id) as string);
        elements.push({
          id,
          type: CatalogType.TALENT,
          className: this.toCatalogClass(className),
          cost: Number(talent.cost ?? 0),
          name: String(talent.name ?? id),
          description: String(talent.description ?? ""),
          raw: talent,
        });
      }
    }
    return elements;
  }

  private mapSpells(data: SpellsJson): CatalogElement[] {
    return data.map((spell) => {
      const id = String((spell.spellId ?? spell.id) as string);
      return {
        id,
        type: CatalogType.SPELL,
        className: this.toCatalogClass(String(spell.class ?? "any")),
        cost: Number(spell.cost ?? 0),
        name: String(spell.name ?? id),
        description: String(spell.description ?? ""),
        raw: spell,
      };
    });
  }

  private mapDictionary(data: DictionaryJson, type: CatalogType): CatalogElement[] {
    return Object.entries(data).map(([key, value]) => ({
      id: key,
      type,
      className: this.toCatalogClass(String(value.class ?? "any")),
      cost: Number(value.cost ?? 0),
      name: String(value.name ?? key),
      description: String(value.description ?? ""),
      raw: value,
    }));
  }

  private toCatalogClass(className: string): ClassName | "any" {
    if (className === "any") return "any";
    if (Object.values(ClassName).includes(className as ClassName)) {
      return className as ClassName;
    }
    return "any";
  }

  private toKey(type: CatalogType, id: string): string {
    return `${type}:${id}`;
  }
}
