// backend/services/player/src/dto/dto-validation.spec.ts
//
// Unit tests for Player DTOs — validates class-validator decorators,
// especially stat bounds and enum constraints.

import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CreateCharacterDto } from './create-character.dto';
import { UpdateCharacterDto } from './update-character.dto';
import { ClassName } from '../entities/character.entity';

// ── Helper ──────────────────────────────────────────────────────────────────

async function expectValid(dto: object): Promise<void> {
  const errors = await validate(dto as any);
  expect(errors).toHaveLength(0);
}

async function expectInvalid(dto: object): Promise<void> {
  const errors = await validate(dto as any);
  expect(errors.length).toBeGreaterThan(0);
}

// ════════════════════════════════════════════════════════════════════════════
// CreateCharacterDto
// ════════════════════════════════════════════════════════════════════════════

describe('CreateCharacterDto', () => {
  function build(overrides: Partial<CreateCharacterDto> = {}): CreateCharacterDto {
    return plainToInstance(CreateCharacterDto, {
      userId: '550e8400-e29b-41d4-a716-446655440000',
      name: 'TestChar',
      ...overrides,
    });
  }

  it('should pass with valid userId and name (no className)', async () => {
    await expectValid(build());
  });

  it('should pass with explicit className', async () => {
    await expectValid(build({ className: ClassName.MAGE }));
  });

  it('should reject invalid UUID', async () => {
    await expectInvalid(build({ userId: 'not-uuid' }));
  });

  it('should reject name shorter than 2 chars', async () => {
    await expectInvalid(build({ name: 'a' }));
  });

  it('should reject name longer than 32 chars', async () => {
    await expectInvalid(build({ name: 'a'.repeat(33) }));
  });

  it('should reject invalid className enum value', async () => {
    await expectInvalid(build({ className: 'wizard' as any }));
  });

  it('should accept all valid ClassName values', async () => {
    for (const cn of Object.values(ClassName)) {
      await expectValid(build({ className: cn }));
    }
  });
});

// ════════════════════════════════════════════════════════════════════════════
// UpdateCharacterDto
// ════════════════════════════════════════════════════════════════════════════

describe('UpdateCharacterDto', () => {
  function build(overrides: Partial<UpdateCharacterDto> = {}): UpdateCharacterDto {
    return plainToInstance(UpdateCharacterDto, overrides);
  }

  it('should pass with no fields (all optional)', async () => {
    await expectValid(build());
  });

  it('should pass with valid stat values', async () => {
    await expectValid(build({ str: 10, dex: 5, int: 8, con: 7 }));
  });

  it('should reject negative stat values', async () => {
    await expectInvalid(build({ str: -1 }));
  });

  it('should reject stats exceeding Max(99)', async () => {
    await expectInvalid(build({ str: 100 }));
  });

  it('should reject negative skill values', async () => {
    await expectInvalid(build({ melee: -1 }));
  });

  it('should reject skills exceeding Max(99)', async () => {
    await expectInvalid(build({ melee: 100 }));
  });

  it('should accept valid currentHP and magicPoints', async () => {
    await expectValid(build({ currentHP: 25, magicPoints: 10 }));
  });

  it('should reject negative currentHP', async () => {
    await expectInvalid(build({ currentHP: -5 }));
  });

  it('should reject currentHP exceeding Max(9999)', async () => {
    await expectInvalid(build({ currentHP: 10000 }));
  });

  it('should accept valid progression arrays', async () => {
    await expectValid(build({
      talents: ['talent_1'],
      inventory: ['sword_iron'],
      spells: ['fireball'],
    }));
  });

  it('should reject non-string items in arrays', async () => {
    await expectInvalid(build({ talents: [123 as any] }));
  });

  it('should accept valid name', async () => {
    await expectValid(build({ name: 'NewName' }));
  });

  it('should reject name shorter than 2 chars', async () => {
    await expectInvalid(build({ name: 'a' }));
  });

  it('should reject name longer than 32 chars', async () => {
    await expectInvalid(build({ name: 'x'.repeat(33) }));
  });
});
