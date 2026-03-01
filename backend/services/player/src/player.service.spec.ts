// backend/services/player/src/player.service.spec.ts
//
// Unit tests for PlayerService — covers character creation with class defaults,
// maxHP formula, HP invariant on update, and CRUD operations.

import { NotFoundException } from '@nestjs/common';
import { PlayerService } from './player.service';
import { CharacterEntity, ClassName, CLASS_DEFAULTS } from './entities/character.entity';

// ── Mock repository ─────────────────────────────────────────────────────────

const mockRepo = {
  find: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
  delete: jest.fn(),
};

const mockCatalog = {
  list: jest.fn(),
  get: jest.fn(),
  validateCompatibility: jest.fn(() => true),
};

// ── Helper: build mock character ────────────────────────────────────────────

function mockCharacter(overrides: Partial<CharacterEntity> = {}): CharacterEntity {
  const defaults = CLASS_DEFAULTS[ClassName.FIGHTER];
  const maxHP = 15 + defaults.con * 2;
  return {
    id: 'a1b2c3d4-e5f6-4a7b-8c9d-e0f1a2b3c4d5',
    userId: '550e8400-e29b-41d4-a716-446655440000',
    name: 'TestFighter',
    className: ClassName.FIGHTER,
    str: defaults.str,
    dex: defaults.dex,
    int: defaults.int,
    con: defaults.con,
    melee: defaults.melee,
    ranged: defaults.ranged,
    magic: defaults.magic,
    maxHP,
    currentHP: maxHP,
    magicPoints: 10,
    maxCustomizationPoints: 20,
    currentCustomizationPoints: 20,
    talents: [],
    inventory: [],
    spells: [],
    equippedTalents: [],
    equippedSpells: [],
    equippedWeapons: [],
    equippedItems: [],
    equippedPotion: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as CharacterEntity;
}

describe('PlayerService', () => {
  let service: PlayerService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new PlayerService(mockRepo as any, mockCatalog as any);
  });

  // ════════════════════════════════════════════════════════════════════════
  // createCharacter
  // ════════════════════════════════════════════════════════════════════════

  describe('createCharacter', () => {
    it('should use provided maxCustomizationPoints when passed', async () => {
      mockRepo.find.mockResolvedValue([]); // no existing chars
      mockRepo.create.mockImplementation((data: any) => ({ ...data }));
      mockRepo.save.mockImplementation((data: any) => Promise.resolve({ id: 'new-id', ...data }));

      await service.createCharacter({
        userId: 'user-1',
        name: 'MyFighter',
        maxCustomizationPoints: 37,
      });

      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          maxCustomizationPoints: 37,
          currentCustomizationPoints: 37,
        }),
      );
    });

    it('should create a fighter by default when no className provided', async () => {
      const defaults = CLASS_DEFAULTS[ClassName.FIGHTER];
      const expectedMaxHP = 15 + defaults.con * 2;

      mockRepo.create.mockImplementation((data: any) => ({ ...data }));
      mockRepo.save.mockImplementation((data: any) => Promise.resolve({ id: 'new-id', ...data }));

      const result = await service.createCharacter({
        userId: 'user-1',
        name: 'MyFighter',
      });

      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          className: ClassName.FIGHTER,
          str: defaults.str,
          dex: defaults.dex,
          int: defaults.int,
          con: defaults.con,
          maxHP: expectedMaxHP,
          currentHP: expectedMaxHP,
        }),
      );
    });

    it('should use correct stats for mage class', async () => {
      const defaults = CLASS_DEFAULTS[ClassName.MAGE];
      const expectedMaxHP = 15 + defaults.con * 2;

      mockRepo.create.mockImplementation((data: any) => ({ ...data }));
      mockRepo.save.mockImplementation((data: any) => Promise.resolve({ id: 'new-id', ...data }));

      await service.createCharacter({
        userId: 'user-1',
        name: 'MyMage',
        className: ClassName.MAGE,
      });

      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          className: ClassName.MAGE,
          str: defaults.str,
          int: defaults.int,
          magic: defaults.magic,
          maxHP: expectedMaxHP,
          currentHP: expectedMaxHP,
        }),
      );
    });

    it('should calculate maxHP correctly for each class', () => {
      for (const [className, defaults] of Object.entries(CLASS_DEFAULTS)) {
        const expected = 15 + defaults.con * 2;
        expect(expected).toBeGreaterThan(0);
        // Verify formula: fighter=29, mage=23, rogue=23, ranger=25, barbarian=31
        if (className === ClassName.FIGHTER) expect(expected).toBe(29);
        if (className === ClassName.MAGE) expect(expected).toBe(23);
        if (className === ClassName.BARBARIAN) expect(expected).toBe(31);
      }
    });

    it('should initialize progression arrays as empty', async () => {
      mockRepo.create.mockImplementation((data: any) => ({ ...data }));
      mockRepo.save.mockImplementation((data: any) => Promise.resolve({ id: 'new-id', ...data }));

      await service.createCharacter({ userId: 'user-1', name: 'Test' });

      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          talents: [],
          inventory: [],
          spells: [],
          equippedTalents: [],
          equippedSpells: [],
          equippedWeapons: [],
          equippedItems: [],
          equippedPotion: null,
        }),
      );
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // findById
  // ════════════════════════════════════════════════════════════════════════

  describe('findById', () => {
    it('should return character when found', async () => {
      const char = mockCharacter();
      mockRepo.findOne.mockResolvedValue(char);

      const result = await service.findById(char.id);
      expect(result).toBe(char);
    });

    it('should throw NotFoundException when not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.findById('ghost')).rejects.toThrow(NotFoundException);
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // update — maxHP recalculation & HP invariant
  // ════════════════════════════════════════════════════════════════════════

  describe('update', () => {
    it('should recalculate maxHP when con changes', async () => {
      const char = mockCharacter({ con: 7, maxHP: 29, currentHP: 29 });
      mockRepo.findOne.mockResolvedValue(char);
      mockRepo.save.mockImplementation((c: any) => Promise.resolve(c));

      const result = await service.update(char.id, { con: 10 });
      expect(result.maxHP).toBe(15 + 10 * 2); // 35
    });

    it('should cap currentHP to maxHP when con decreases', async () => {
      const char = mockCharacter({ con: 7, maxHP: 29, currentHP: 29 });
      mockRepo.findOne.mockResolvedValue(char);
      mockRepo.save.mockImplementation((c: any) => Promise.resolve(c));

      // Decrease con from 7 to 3 → maxHP = 15 + 3*2 = 21
      const result = await service.update(char.id, { con: 3 });
      expect(result.maxHP).toBe(21);
      expect(result.currentHP).toBeLessThanOrEqual(result.maxHP);
    });

    it('should not allow maxHP to be set directly via dto', async () => {
      const char = mockCharacter({ maxHP: 29 });
      mockRepo.findOne.mockResolvedValue(char);
      mockRepo.save.mockImplementation((c: any) => Promise.resolve(c));

      // Try sneaking maxHP into the update — service should strip it
      const result = await service.update(char.id, { maxHP: 9999 } as any);
      // maxHP should remain based on con, not the injected value
      expect(result.maxHP).toBe(29); // unchanged from original con
    });

    it('should preserve currentHP invariant: currentHP <= maxHP', async () => {
      const char = mockCharacter({ con: 5, maxHP: 25, currentHP: 25 });
      mockRepo.findOne.mockResolvedValue(char);
      mockRepo.save.mockImplementation((c: any) => Promise.resolve(c));

      // Set currentHP higher than maxHP directly
      const result = await service.update(char.id, { currentHP: 999 });
      expect(result.currentHP).toBeLessThanOrEqual(result.maxHP);
    });

    it('should update name without affecting stats', async () => {
      const char = mockCharacter();
      mockRepo.findOne.mockResolvedValue(char);
      mockRepo.save.mockImplementation((c: any) => Promise.resolve(c));

      const result = await service.update(char.id, { name: 'NewName' });
      expect(result.name).toBe('NewName');
      expect(result.maxHP).toBe(char.maxHP); // unchanged
    });

    it('should update progression arrays', async () => {
      const char = mockCharacter();
      mockRepo.findOne.mockResolvedValue(char);
      mockRepo.save.mockImplementation((c: any) => Promise.resolve(c));

      const result = await service.update(char.id, {
        talents: ['talent_1', 'talent_2'],
        inventory: ['sword_iron'],
        spells: ['fireball'],
      });
      expect(result.talents).toEqual(['talent_1', 'talent_2']);
      expect(result.inventory).toEqual(['sword_iron']);
      expect(result.spells).toEqual(['fireball']);
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // remove / removeByUserId
  // ════════════════════════════════════════════════════════════════════════

  describe('remove', () => {
    it('should remove a character', async () => {
      const char = mockCharacter();
      mockRepo.findOne.mockResolvedValue(char);
      mockRepo.remove.mockResolvedValue(undefined);

      await service.remove(char.id);
      expect(mockRepo.remove).toHaveBeenCalledWith(char);
    });
  });

  describe('removeByUserId', () => {
    it('should delete all characters for a user and return count', async () => {
      mockRepo.delete.mockResolvedValue({ affected: 3 });

      const count = await service.removeByUserId('user-1');
      expect(count).toBe(3);
      expect(mockRepo.delete).toHaveBeenCalledWith({ userId: 'user-1' });
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // progression
  // ════════════════════════════════════════════════════════════════════════

  describe('progression', () => {
    it('should unlock a compatible talent and consume points', async () => {
      const char = mockCharacter({ className: ClassName.FIGHTER, currentCustomizationPoints: 10 });
      mockRepo.findOne.mockResolvedValue(char);
      mockRepo.save.mockImplementation((c: any) => Promise.resolve(c));
      mockCatalog.get.mockReturnValue({
        id: 'fighter_power_strike',
        type: 'talent',
        className: ClassName.FIGHTER,
        cost: 2,
        name: 'Power Strike',
        raw: {},
      });
      mockCatalog.validateCompatibility.mockReturnValue(true);

      const result = await service.unlockElement(char.id, {
        type: 'talent' as any,
        elementId: 'fighter_power_strike',
      });

      expect(result.owned.talents).toContain('fighter_power_strike');
      expect(result.customizationPoints.current).toBe(8);
    });

    it('should equip and unequip a weapon from inventory', async () => {
      const char = mockCharacter({ inventory: ['war_hammer'] });
      mockRepo.findOne.mockResolvedValue(char);
      mockRepo.save.mockImplementation((c: any) => Promise.resolve(c));
      mockCatalog.get.mockReturnValue({
        id: 'war_hammer',
        type: 'weapon',
        className: ClassName.BARBARIAN,
        cost: 0,
        name: 'War hammer',
        raw: {},
      });
      mockCatalog.validateCompatibility.mockReturnValue(true);

      const equipped = await service.equipElement(char.id, {
        type: 'weapon' as any,
        elementId: 'war_hammer',
      });
      expect(equipped.equipped.weapons).toContain('war_hammer');

      const unequipped = await service.unequipElement(char.id, {
        type: 'weapon' as any,
        elementId: 'war_hammer',
      });
      expect(unequipped.equipped.weapons).not.toContain('war_hammer');
    });

    it('should reject equipping passive talents (always active)', async () => {
      const char = mockCharacter({
        className: ClassName.FIGHTER,
        talents: ['fighter_power_strike'],
      });
      mockRepo.findOne.mockResolvedValue(char);
      mockCatalog.get.mockReturnValue({
        id: 'fighter_power_strike',
        type: 'talent',
        className: ClassName.FIGHTER,
        cost: 2,
        name: 'Power Strike',
        raw: { type: 'passive', effects: { str: 2 } },
      });
      mockCatalog.validateCompatibility.mockReturnValue(true);

      await expect(
        service.equipElement(char.id, {
          type: 'talent' as any,
          elementId: 'fighter_power_strike',
        }),
      ).rejects.toThrow('always active');
    });

    it('should reject equipping spells for non-mage classes', async () => {
      const char = mockCharacter({
        className: ClassName.FIGHTER,
        spells: ['mage_fireball'],
      });
      mockRepo.findOne.mockResolvedValue(char);
      mockCatalog.get.mockReturnValue({
        id: 'mage_fireball',
        type: 'spell',
        className: ClassName.MAGE,
        cost: 20,
        name: 'Fireball',
        raw: { type: 'active' },
      });
      mockCatalog.validateCompatibility.mockReturnValue(true);

      await expect(
        service.equipElement(char.id, {
          type: 'spell' as any,
          elementId: 'mage_fireball',
        }),
      ).rejects.toThrow('cannot equip spells');
    });

    it('should return base and modifiers from passive talents and equipped items', async () => {
      const char = mockCharacter({
        str: 4,
        con: 5,
        talents: ['fighter_power_strike'],
        inventory: ['small_shield'],
        equippedItems: ['small_shield'],
      });
      mockRepo.findOne.mockResolvedValue(char);
      mockCatalog.get.mockImplementation((type: string, id: string) => {
        if (type === 'talent' && id === 'fighter_power_strike') {
          return {
            id: 'fighter_power_strike',
            type: 'talent',
            className: ClassName.FIGHTER,
            cost: 2,
            name: 'Power Strike',
            raw: { type: 'passive', effects: { str: 2, con: 1, hp: 1 } },
          };
        }
        if (type === 'item' && id === 'small_shield') {
          return {
            id: 'small_shield',
            type: 'item',
            className: 'any',
            cost: 5,
            name: 'Small shield',
            raw: { effect: { str: 1 } },
          };
        }
        throw new Error('not found');
      });

      const stats = await service.getCharacterStatBreakdown(char.id);
      expect(stats.stats.str.base).toBe(4);
      expect(stats.stats.str.mods).toBe(3);
      expect(stats.stats.str.total).toBe(7);
      expect(stats.flat.str_base).toBe(4);
      expect(stats.flat.str_mods).toBe(3);
      expect(stats.flat.str_total).toBe(7);
      expect(stats.flat.maxHP_base).toBe(25);
      expect(stats.flat.maxHP_mods).toBe(3); // con +1 => +2 HP, hp +1 => +1 HP
      expect(stats.flat.maxHP_total).toBe(28);
    });

    it('should return a single stat breakdown', async () => {
      const char = mockCharacter({
        str: 4,
        talents: ['fighter_power_strike'],
      });
      mockRepo.findOne.mockResolvedValue(char);
      mockCatalog.get.mockImplementation((type: string, id: string) => {
        if (type === 'talent' && id === 'fighter_power_strike') {
          return {
            id: 'fighter_power_strike',
            type: 'talent',
            className: ClassName.FIGHTER,
            cost: 2,
            name: 'Power Strike',
            raw: { type: 'passive', effects: { str: 2 } },
          };
        }
        throw new Error('not found');
      });

      const strOnly = await service.getCharacterSingleStatBreakdown(char.id, 'str');
      expect(strOnly.stat).toBe('str');
      expect(strOnly.base).toBe(4);
      expect(strOnly.mods).toBe(2);
      expect(strOnly.total).toBe(6);

      const hpOnly = await service.getCharacterSingleStatBreakdown(char.id, 'maxHP');
      expect(hpOnly.stat).toBe('maxHP');
      expect(hpOnly.base).toBe(15 + char.con * 2);
      expect(hpOnly.mods).toBe(0);
    });
  });
  
  describe('syncCustomizationPointsForUser', () => {
    it('should preserve spent points while updating max', async () => {
      const chars = [
        mockCharacter({ id: 'c1', maxCustomizationPoints: 20, currentCustomizationPoints: 14 }), // spent 6
        mockCharacter({ id: 'c2', maxCustomizationPoints: 20, currentCustomizationPoints: 20 }), // spent 0
      ];

      mockRepo.find.mockResolvedValue(chars);
      mockRepo.save.mockResolvedValue(chars);

      const result = await service.syncCustomizationPointsForUser('user-1', 35);

      expect(mockRepo.save).toHaveBeenCalled();
      expect(chars[0].maxCustomizationPoints).toBe(35);
      expect(chars[0].currentCustomizationPoints).toBe(29); // 35 - 6
      expect(chars[1].currentCustomizationPoints).toBe(35);
      expect(result.updated).toBe(2);
    });
  });

});
