// backend/services/users/src/users.service.spec.ts
//
// Unit tests for AccountsService — covers public profile DTO, online status,
// registration status, password change, and account creation logic.

import { NotFoundException, BadRequestException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { AccountsService } from './users.service';
import { UserAccountEntity, ProfileDataJson, DEFAULT_PRIVACY_SETTINGS } from './entities/user-account.entity';

// ── Mock repository ─────────────────────────────────────────────────────────

const mockRepo = {
  find: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  remove: jest.fn(),
  delete: jest.fn(),
  createQueryBuilder: jest.fn(),
};

const mockCascadeCleanup = {
  onUserDeleted: jest.fn().mockResolvedValue(undefined),
};

// ── Helper: build mock entity ───────────────────────────────────────────────

function mockAccount(overrides: Partial<UserAccountEntity> = {}): UserAccountEntity {
  return {
    id: '550e8400-e29b-41d4-a716-446655440000',
    ftId: 12345,
    login: 'testuser',
    email: 'test@student.42.fr',
    imageUrl: 'https://cdn.intra.42.fr/test.jpg',
    profileData: {
      firstName: 'Test',
      lastName: 'User',
      displayName: 'Test User',
      poolYear: '2023',
      poolMonth: 'july',
      wallet: 100,
      correctionPoints: 10,
      cursusLevel: 4.2,
      isStaff: false,
      coalition: 'The Federation',
      coalitionColor: '#00babc',
      approvedProjects: [{ id: 1, name: 'Libft', slug: 'libft', finalMark: 100, markedAt: '2024-01-01' }],
      projectScores: { libft: 100 },
    } as ProfileDataJson,
    password: null,
    registrationComplete: false,
    failedLoginAttempts: 0,
    lockedUntil: null,
    customizationPoints: 5,
    statusMessage: 'Hello!',
    customAvatar: null,
    lastSeenAt: null,
    privacySettings: { ...DEFAULT_PRIVACY_SETTINGS },
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-06-01'),
    lastLoginAt: new Date('2024-06-01'),
    ...overrides,
  } as UserAccountEntity;
}

describe('AccountsService', () => {
  let service: AccountsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AccountsService(
      mockRepo as any,
      mockCascadeCleanup as any,
    );
  });

  // ════════════════════════════════════════════════════════════════════════
  // isOnline
  // ════════════════════════════════════════════════════════════════════════

  describe('isOnline', () => {
    it('should return false when lastSeenAt is null', () => {
      const account = mockAccount({ lastSeenAt: null });
      expect(service.isOnline(account)).toBe(false);
    });

    it('should return true when lastSeenAt is within 5 minutes', () => {
      const account = mockAccount({
        lastSeenAt: new Date(Date.now() - 2 * 60 * 1000), // 2 min ago
      });
      expect(service.isOnline(account)).toBe(true);
    });

    it('should return false when lastSeenAt is older than 5 minutes', () => {
      const account = mockAccount({
        lastSeenAt: new Date(Date.now() - 10 * 60 * 1000), // 10 min ago
      });
      expect(service.isOnline(account)).toBe(false);
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // findById
  // ════════════════════════════════════════════════════════════════════════

  describe('findById', () => {
    it('should return the account when found', async () => {
      const account = mockAccount();
      mockRepo.findOne.mockResolvedValue(account);

      const result = await service.findById(account.id);
      expect(result).toBe(account);
    });

    it('should throw NotFoundException when not found', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      await expect(service.findById('nonexistent-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // getPublicProfile
  // ════════════════════════════════════════════════════════════════════════

  describe('getPublicProfile', () => {
    it('should return a PublicProfileResponseDto with correct fields', async () => {
      const account = mockAccount({
        customAvatar: 'data:image/png;base64,abc',
        lastSeenAt: new Date(Date.now() - 1000), // online
      });
      mockRepo.findOne.mockResolvedValue(account);

      const result = await service.getPublicProfile(account.id);

      expect(result.id).toBe(account.id);
      expect(result.login).toBe(account.login);
      expect(result.displayName).toBe('Test User');
      expect(result.avatar).toBe('data:image/png;base64,abc'); // customAvatar preferred
      expect(result.online).toBe(true);
      expect(result.customizationPoints).toBe(5);
      // Should NOT leak sensitive fields
      expect(result).not.toHaveProperty('password');
      expect(result).not.toHaveProperty('failedLoginAttempts');
      expect(result).not.toHaveProperty('lockedUntil');
    });

    it('should fallback to imageUrl when customAvatar is null', async () => {
      const account = mockAccount({ customAvatar: null });
      mockRepo.findOne.mockResolvedValue(account);

      const result = await service.getPublicProfile(account.id);
      expect(result.avatar).toBe(account.imageUrl);
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // heartbeat
  // ════════════════════════════════════════════════════════════════════════

  describe('heartbeat', () => {
    it('should update lastSeenAt and return online=true', async () => {
      const account = mockAccount();
      mockRepo.findOne.mockResolvedValue(account);
      mockRepo.save.mockImplementation((a: any) => Promise.resolve(a));

      const result = await service.heartbeat(account.id);
      expect(result.online).toBe(true);
      expect(result.lastSeenAt).toBeInstanceOf(Date);
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // getRegistrationStatus
  // ════════════════════════════════════════════════════════════════════════

  describe('getRegistrationStatus', () => {
    it('should return registrationComplete=false and hasPassword=false for new user', async () => {
      const qb = {
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockAccount({ registrationComplete: false, password: null })),
      };
      mockRepo.createQueryBuilder.mockReturnValue(qb);

      const result = await service.getRegistrationStatus('user-id');
      expect(result.registrationComplete).toBe(false);
      expect(result.hasPassword).toBe(false);
    });

    it('should return registrationComplete=true and hasPassword=true when complete', async () => {
      const qb = {
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(
          mockAccount({ registrationComplete: true, password: '$2b$12$hashed' }),
        ),
      };
      mockRepo.createQueryBuilder.mockReturnValue(qb);

      const result = await service.getRegistrationStatus('user-id');
      expect(result.registrationComplete).toBe(true);
      expect(result.hasPassword).toBe(true);
    });

    it('should throw NotFoundException when user not found', async () => {
      const qb = {
        addSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      };
      mockRepo.createQueryBuilder.mockReturnValue(qb);

      await expect(service.getRegistrationStatus('ghost')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // remove (cascade cleanup)
  // ════════════════════════════════════════════════════════════════════════

  describe('remove', () => {
    it('should call cascadeCleanup.onUserDeleted before removing account', async () => {
      const account = mockAccount();
      mockRepo.findOne.mockResolvedValue(account);
      mockRepo.remove.mockResolvedValue(undefined);

      await service.remove(account.id);

      expect(mockCascadeCleanup.onUserDeleted).toHaveBeenCalledWith(account.id);
      expect(mockRepo.remove).toHaveBeenCalledWith(account);
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // updateProfile
  // ════════════════════════════════════════════════════════════════════════

  describe('updateProfile', () => {
    it('should update statusMessage', async () => {
      const account = mockAccount();
      mockRepo.findOne.mockResolvedValue(account);
      mockRepo.save.mockImplementation((a: any) => Promise.resolve(a));

      const result = await service.updateProfile(account.id, { statusMessage: 'New status!' });
      expect(result.statusMessage).toBe('New status!');
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // uploadAvatar / removeAvatar
  // ════════════════════════════════════════════════════════════════════════

  describe('avatar operations', () => {
    it('should set customAvatar on upload', async () => {
      const account = mockAccount();
      mockRepo.findOne.mockResolvedValue(account);
      mockRepo.save.mockImplementation((a: any) => Promise.resolve(a));

      const result = await service.uploadAvatar(account.id, 'data:image/png;base64,abc');
      expect(result.customAvatar).toBe('data:image/png;base64,abc');
    });

    it('should nullify customAvatar on remove', async () => {
      const account = mockAccount({ customAvatar: 'data:...' });
      mockRepo.findOne.mockResolvedValue(account);
      mockRepo.save.mockImplementation((a: any) => Promise.resolve(a));

      const result = await service.removeAvatar(account.id);
      expect(result.customAvatar).toBeNull();
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // updatePrivacySettings
  // ════════════════════════════════════════════════════════════════════════

  describe('updatePrivacySettings', () => {
    it('should set a single privacy field (partial merge)', async () => {
      const account = mockAccount({
        privacySettings: {
          showLevel: true,
          showProjects: true,
          showStats: true,
          showFriends: true,
          showStatus: true,
        },
      });
      mockRepo.findOne.mockResolvedValue(account);
      mockRepo.save.mockImplementation((a: any) => Promise.resolve(a));

      const result = await service.updatePrivacySettings(account.id, { showProjects: false });
      expect(result.privacySettings).toEqual({
        showLevel: true,
        showProjects: false,
        showStats: true,
        showFriends: true,
        showStatus: true,
      });
    });

    it('should update multiple privacy fields at once', async () => {
      const account = mockAccount({
        privacySettings: {
          showLevel: true,
          showProjects: true,
          showStats: true,
          showFriends: true,
          showStatus: true,
        },
      });
      mockRepo.findOne.mockResolvedValue(account);
      mockRepo.save.mockImplementation((a: any) => Promise.resolve(a));

      const result = await service.updatePrivacySettings(account.id, {
        showLevel: false,
        showFriends: false,
        showStatus: false,
      });
      expect(result.privacySettings).toEqual({
        showLevel: false,
        showProjects: true,
        showStats: true,
        showFriends: false,
        showStatus: false,
      });
    });

    it('should throw NotFoundException for unknown user', async () => {
      mockRepo.findOne.mockResolvedValue(null);
      await expect(
        service.updatePrivacySettings('nonexistent-id', { showLevel: false }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should persist via repo.save', async () => {
      const account = mockAccount({
        privacySettings: {
          showLevel: true,
          showProjects: true,
          showStats: true,
          showFriends: true,
          showStatus: true,
        },
      });
      mockRepo.findOne.mockResolvedValue(account);
      mockRepo.save.mockImplementation((a: any) => Promise.resolve(a));

      await service.updatePrivacySettings(account.id, { showStats: false });
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
      expect(mockRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          privacySettings: expect.objectContaining({ showStats: false }),
        }),
      );
    });

    it('should not alter other entity fields', async () => {
      const account = mockAccount({
        statusMessage: 'Keep me!',
        privacySettings: {
          showLevel: true,
          showProjects: true,
          showStats: true,
          showFriends: true,
          showStatus: true,
        },
      });
      mockRepo.findOne.mockResolvedValue(account);
      mockRepo.save.mockImplementation((a: any) => Promise.resolve(a));

      await service.updatePrivacySettings(account.id, { showProjects: false });
      expect(account.statusMessage).toBe('Keep me!');
      expect(account.login).toBe('testuser');
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // getPublicProfile — privacySettings in response
  // ════════════════════════════════════════════════════════════════════════

  describe('getPublicProfile privacySettings', () => {
    it('should include privacySettings in public profile response', async () => {
      const privacy = {
        showLevel: false,
        showProjects: true,
        showStats: false,
        showFriends: true,
        showStatus: true,
      };
      const account = mockAccount({ privacySettings: privacy });
      mockRepo.findOne.mockResolvedValue(account);

      const result = await service.getPublicProfile(account.id);
      expect(result.privacySettings).toEqual(privacy);
    });

    it('should use defaults when privacySettings is null/undefined', async () => {
      const account = mockAccount({ privacySettings: undefined as any });
      mockRepo.findOne.mockResolvedValue(account);

      const result = await service.getPublicProfile(account.id);
      expect(result.privacySettings).toEqual({
        showLevel: true,
        showProjects: true,
        showStats: true,
        showFriends: true,
        showStatus: true,
      });
    });
  });
});
