// backend/services/users/src/dto/dto-validation.spec.ts
//
// Unit tests for Users (Accounts) DTOs — validates class-validator decorators.

import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { ChangePasswordDto } from './change-password.dto';
import { CompleteRegistrationDto } from './complete-registration.dto';
import { LoginLocalDto } from './login-local.dto';
import { UpdateProfileDto } from './update-profile.dto';
import { UploadAvatarDto } from './upload-avatar.dto';
import { OnlineStatusDto } from './online-status.dto';
import { CreateAccountDto } from './create-account.dto';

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
// ChangePasswordDto
// ════════════════════════════════════════════════════════════════════════════

describe('ChangePasswordDto', () => {
  function build(overrides: Partial<ChangePasswordDto> = {}): ChangePasswordDto {
    return plainToInstance(ChangePasswordDto, {
      userId: 'a1b2c3d4-e5f6-4a7b-8c9d-e0f1a2b3c4d5',
      currentPassword: 'OldPass1!',
      newPassword: 'NewPass1!',
      ...overrides,
    });
  }

  it('should pass with valid data', async () => {
    await expectValid(build());
  });

  it('should reject invalid UUID', async () => {
    await expectInvalid(build({ userId: 'not-a-uuid' }));
  });

  it('should reject newPassword exceeding 72 chars (bcrypt limit)', async () => {
    await expectInvalid(build({ newPassword: 'Aa1!' + 'x'.repeat(70) }));
  });

  it('should reject newPassword without complexity', async () => {
    await expectInvalid(build({ newPassword: 'simplepassword' }));
  });
});

// ════════════════════════════════════════════════════════════════════════════
// CompleteRegistrationDto
// ════════════════════════════════════════════════════════════════════════════

describe('CompleteRegistrationDto', () => {
  function build(overrides: Partial<CompleteRegistrationDto> = {}): CompleteRegistrationDto {
    return plainToInstance(CompleteRegistrationDto, {
      userId: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
      password: 'StrongPass1!',
      ...overrides,
    });
  }

  it('should pass with valid data', async () => {
    await expectValid(build());
  });

  it('should reject short password (< 8)', async () => {
    await expectInvalid(build({ password: 'Ab1!' }));
  });

  it('should reject password exceeding 72 chars', async () => {
    await expectInvalid(build({ password: 'Aa1!' + 'x'.repeat(70) }));
  });

  it('should reject password without uppercase', async () => {
    await expectInvalid(build({ password: 'nouppercase1!' }));
  });
});

// ════════════════════════════════════════════════════════════════════════════
// LoginLocalDto
// ════════════════════════════════════════════════════════════════════════════

describe('LoginLocalDto', () => {
  function build(overrides: Partial<LoginLocalDto> = {}): LoginLocalDto {
    return plainToInstance(LoginLocalDto, {
      email: 'user@42.fr',
      password: 'Test1234!',
      ...overrides,
    });
  }

  it('should pass with valid data', async () => {
    await expectValid(build());
  });

  it('should reject invalid email', async () => {
    await expectInvalid(build({ email: 'bad' }));
  });

  it('should reject password > 72 chars', async () => {
    await expectInvalid(build({ password: 'x'.repeat(73) }));
  });
});

// ════════════════════════════════════════════════════════════════════════════
// UpdateProfileDto
// ════════════════════════════════════════════════════════════════════════════

describe('UpdateProfileDto', () => {
  it('should pass with valid statusMessage', async () => {
    const dto = plainToInstance(UpdateProfileDto, { statusMessage: 'Hi there!' });
    await expectValid(dto);
  });

  it('should pass with null statusMessage', async () => {
    const dto = plainToInstance(UpdateProfileDto, { statusMessage: null });
    await expectValid(dto);
  });

  it('should reject statusMessage exceeding 280 chars', async () => {
    const dto = plainToInstance(UpdateProfileDto, { statusMessage: 'a'.repeat(281) });
    await expectInvalid(dto);
  });
});

// ════════════════════════════════════════════════════════════════════════════
// UploadAvatarDto
// ════════════════════════════════════════════════════════════════════════════

describe('UploadAvatarDto', () => {
  it('should pass with valid base64 PNG data URI', async () => {
    const dto = plainToInstance(UploadAvatarDto, {
      avatar: 'data:image/png;base64,iVBORw0KGgoAAAANSUh',
    });
    await expectValid(dto);
  });

  it('should pass with valid JPEG data URI', async () => {
    const dto = plainToInstance(UploadAvatarDto, {
      avatar: 'data:image/jpeg;base64,/9j/4AAQSkZJRg',
    });
    await expectValid(dto);
  });

  it('should reject non-data-URI string', async () => {
    const dto = plainToInstance(UploadAvatarDto, {
      avatar: 'https://example.com/image.png',
    });
    await expectInvalid(dto);
  });

  it('should reject unsupported image type', async () => {
    const dto = plainToInstance(UploadAvatarDto, {
      avatar: 'data:image/svg+xml;base64,abc',
    });
    await expectInvalid(dto);
  });
});

// ════════════════════════════════════════════════════════════════════════════
// OnlineStatusDto
// ════════════════════════════════════════════════════════════════════════════

describe('OnlineStatusDto', () => {
  it('should pass with array of valid UUIDs', async () => {
    const dto = plainToInstance(OnlineStatusDto, {
      userIds: [
        'a1b2c3d4-e5f6-4a7b-8c9d-e0f1a2b3c4d5',
        'f47ac10b-58cc-4372-a567-0e02b2c3d479',
      ],
    });
    await expectValid(dto);
  });

  it('should reject non-UUID strings in array', async () => {
    const dto = plainToInstance(OnlineStatusDto, {
      userIds: ['not-a-uuid'],
    });
    await expectInvalid(dto);
  });

  it('should reject array exceeding 100 items', async () => {
    const uuid = 'a1b2c3d4-e5f6-4a7b-8c9d-e0f1a2b3c4d5';
    const dto = plainToInstance(OnlineStatusDto, {
      userIds: Array(101).fill(uuid),
    });
    await expectInvalid(dto);
  });
});

// ════════════════════════════════════════════════════════════════════════════
// CreateAccountDto
// ════════════════════════════════════════════════════════════════════════════

describe('CreateAccountDto', () => {
  function build(overrides: any = {}): CreateAccountDto {
    return plainToInstance(CreateAccountDto, {
      ftId: 12345,
      login: 'jdoe',
      email: 'jdoe@student.42.fr',
      profileData: {
        firstName: 'John',
        lastName: 'Doe',
        displayName: 'John Doe',
        poolYear: '2023',
        poolMonth: 'july',
        wallet: 100,
        correctionPoints: 10,
        cursusLevel: 4.2,
        isStaff: false,
      },
      ...overrides,
    });
  }

  it('should pass with valid data', async () => {
    await expectValid(build());
  });

  it('should reject invalid email', async () => {
    await expectInvalid(build({ email: 'bad' }));
  });

  it('should reject missing login', async () => {
    await expectInvalid(build({ login: 123 }));
  });
});
