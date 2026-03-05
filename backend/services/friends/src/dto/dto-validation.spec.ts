// backend/services/friends/src/dto/dto-validation.spec.ts
//
// Unit tests for Friends DTOs — validates class-validator decorators.

import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CreateFriendshipDto } from './create-friendship.dto';
import { FriendshipActionDto } from './friendship-action.dto';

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
// CreateFriendshipDto
// ════════════════════════════════════════════════════════════════════════════

describe('CreateFriendshipDto', () => {
  function build(overrides: Partial<CreateFriendshipDto> = {}): CreateFriendshipDto {
    return plainToInstance(CreateFriendshipDto, {
      requesterId: '550e8400-e29b-41d4-a716-446655440000',
      addresseeId: '6ba7b810-9dad-41d1-80b4-00c04fd430c8',
      ...overrides,
    });
  }

  it('should pass with valid UUIDs', async () => {
    await expectValid(build());
  });

  it('should reject invalid requesterId', async () => {
    await expectInvalid(build({ requesterId: 'not-a-uuid' }));
  });

  it('should reject invalid addresseeId', async () => {
    await expectInvalid(build({ addresseeId: '12345' }));
  });

  it('should reject empty requesterId', async () => {
    await expectInvalid(build({ requesterId: '' }));
  });
});

// ════════════════════════════════════════════════════════════════════════════
// FriendshipActionDto
// ════════════════════════════════════════════════════════════════════════════

describe('FriendshipActionDto', () => {
  it('should pass with valid UUID', async () => {
    const dto = plainToInstance(FriendshipActionDto, {
      userId: '550e8400-e29b-41d4-a716-446655440000',
    });
    await expectValid(dto);
  });

  it('should reject invalid UUID', async () => {
    const dto = plainToInstance(FriendshipActionDto, {
      userId: 'bad-uuid',
    });
    await expectInvalid(dto);
  });

  it('should reject missing userId', async () => {
    const dto = plainToInstance(FriendshipActionDto, {});
    await expectInvalid(dto);
  });
});
