// backend/services/auth/src/dto/dto-validation.spec.ts
//
// Unit tests for Auth DTOs — validates class-validator decorators.

import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { ChangePasswordDto } from './change-password.dto';
import { LoginLocalDto } from './login-local.dto';
import { AuthCallbackDto } from './auth-callback.dto';

// ── Helper ──────────────────────────────────────────────────────────────────

async function expectValid(dto: object): Promise<void> {
  const errors = await validate(dto as any);
  expect(errors).toHaveLength(0);
}

async function expectInvalid(dto: object, count?: number): Promise<void> {
  const errors = await validate(dto as any);
  expect(errors.length).toBeGreaterThan(0);
  if (count !== undefined) expect(errors).toHaveLength(count);
}

// ════════════════════════════════════════════════════════════════════════════
// ChangePasswordDto
// ════════════════════════════════════════════════════════════════════════════

describe('ChangePasswordDto', () => {
  function build(partial: Partial<ChangePasswordDto> = {}): ChangePasswordDto {
    return plainToInstance(ChangePasswordDto, {
      currentPassword: 'OldPass1!',
      newPassword: 'NewPass1!',
      ...partial,
    });
  }

  it('should pass with valid data', async () => {
    await expectValid(build());
  });

  it('should reject when currentPassword is empty', async () => {
    await expectInvalid(build({ currentPassword: '' }));
  });

  it('should reject when newPassword is too short (< 8)', async () => {
    await expectInvalid(build({ newPassword: 'Ab1!' }));
  });

  it('should reject when newPassword exceeds 72 characters', async () => {
    const long = 'Aa1!' + 'x'.repeat(70);
    await expectInvalid(build({ newPassword: long }));
  });

  it('should reject newPassword without uppercase letter', async () => {
    await expectInvalid(build({ newPassword: 'lowercase1!' }));
  });

  it('should reject newPassword without lowercase letter', async () => {
    await expectInvalid(build({ newPassword: 'UPPERCASE1!' }));
  });

  it('should reject newPassword without digit', async () => {
    await expectInvalid(build({ newPassword: 'NoDigitHere!' }));
  });

  it('should reject newPassword without special character', async () => {
    await expectInvalid(build({ newPassword: 'NoSpecial1a' }));
  });
});

// ════════════════════════════════════════════════════════════════════════════
// LoginLocalDto
// ════════════════════════════════════════════════════════════════════════════

describe('LoginLocalDto', () => {
  function build(partial: Partial<LoginLocalDto> = {}): LoginLocalDto {
    return plainToInstance(LoginLocalDto, {
      email: 'user@student.42.fr',
      password: 'SomePass1!',
      ...partial,
    });
  }

  it('should pass with valid data', async () => {
    await expectValid(build());
  });

  it('should reject invalid email', async () => {
    await expectInvalid(build({ email: 'not-an-email' }));
  });

  it('should reject empty password', async () => {
    await expectInvalid(build({ password: '' }));
  });

  it('should reject password exceeding 72 characters', async () => {
    await expectInvalid(build({ password: 'x'.repeat(73) }));
  });
});

// ════════════════════════════════════════════════════════════════════════════
// AuthCallbackDto
// ════════════════════════════════════════════════════════════════════════════

describe('AuthCallbackDto', () => {
  function build(partial: Partial<AuthCallbackDto> = {}): AuthCallbackDto {
    return plainToInstance(AuthCallbackDto, {
      code: 'abc123',
      ...partial,
    });
  }

  it('should pass with valid code', async () => {
    await expectValid(build());
  });

  it('should pass with code + optional state', async () => {
    await expectValid(build({ state: 'state-xyz' }));
  });

  it('should reject empty code', async () => {
    await expectInvalid(build({ code: '' }));
  });

  it('should reject missing code', async () => {
    const dto = plainToInstance(AuthCallbackDto, {});
    await expectInvalid(dto);
  });
});
