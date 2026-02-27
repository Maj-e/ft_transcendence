// backend/services/friends/src/friends.service.spec.ts
//
// Unit tests for FriendsService — covers bidirectional logic,
// accept/reject authorization, self-request guard, and auto-accept.

import { NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { FriendsService } from './friends.service';
import { FriendshipEntity, FriendshipStatus } from './entities/friendship.entity';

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

// ── Helper: build mock friendship ───────────────────────────────────────────

const USER_A = '550e8400-e29b-41d4-a716-446655440000';
const USER_B = '6ba7b810-9dad-41d1-80b4-00c04fd430c8';

function mockFriendship(overrides: Partial<FriendshipEntity> = {}): FriendshipEntity {
  return {
    id: 'a1b2c3d4-e5f6-4a7b-8c9d-e0f1a2b3c4d5',
    requesterId: USER_A,
    addresseeId: USER_B,
    status: FriendshipStatus.PENDING,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as FriendshipEntity;
}

describe('FriendsService', () => {
  let service: FriendsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new FriendsService(mockRepo as any);
  });

  // ════════════════════════════════════════════════════════════════════════
  // sendRequest
  // ════════════════════════════════════════════════════════════════════════

  describe('sendRequest', () => {
    it('should reject sending a friend request to yourself', async () => {
      await expect(
        service.sendRequest({ requesterId: USER_A, addresseeId: USER_A }),
      ).rejects.toThrow(BadRequestException);
    });

    it('should create a new PENDING friendship when no prior relation', async () => {
      // findExistingRelation returns null
      const qb = {
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      };
      mockRepo.createQueryBuilder.mockReturnValue(qb);

      const created = mockFriendship();
      mockRepo.create.mockReturnValue(created);
      mockRepo.save.mockResolvedValue(created);

      const result = await service.sendRequest({ requesterId: USER_A, addresseeId: USER_B });
      expect(result.status).toBe(FriendshipStatus.PENDING);
      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ status: FriendshipStatus.PENDING }),
      );
    });

    it('should throw ConflictException if already friends', async () => {
      const qb = {
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockFriendship({ status: FriendshipStatus.ACCEPTED })),
      };
      mockRepo.createQueryBuilder.mockReturnValue(qb);

      await expect(
        service.sendRequest({ requesterId: USER_A, addresseeId: USER_B }),
      ).rejects.toThrow(ConflictException);
    });

    it('should auto-accept if reverse PENDING request exists', async () => {
      // B sent request to A, now A sends request to B → auto-accept
      const existing = mockFriendship({
        requesterId: USER_B,
        addresseeId: USER_A,
        status: FriendshipStatus.PENDING,
      });
      const qb = {
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(existing),
      };
      mockRepo.createQueryBuilder.mockReturnValue(qb);
      mockRepo.save.mockImplementation((e: any) => Promise.resolve(e));

      const result = await service.sendRequest({ requesterId: USER_A, addresseeId: USER_B });
      expect(result.status).toBe(FriendshipStatus.ACCEPTED);
    });

    it('should throw ConflictException for duplicate PENDING in same direction', async () => {
      const existing = mockFriendship({
        requesterId: USER_A,
        addresseeId: USER_B,
        status: FriendshipStatus.PENDING,
      });
      const qb = {
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(existing),
      };
      mockRepo.createQueryBuilder.mockReturnValue(qb);

      await expect(
        service.sendRequest({ requesterId: USER_A, addresseeId: USER_B }),
      ).rejects.toThrow(ConflictException);
    });

    it('should allow re-sending after rejection', async () => {
      const existing = mockFriendship({ status: FriendshipStatus.REJECTED });
      const qb = {
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(existing),
      };
      mockRepo.createQueryBuilder.mockReturnValue(qb);
      mockRepo.save.mockImplementation((e: any) => Promise.resolve(e));

      const result = await service.sendRequest({ requesterId: USER_A, addresseeId: USER_B });
      expect(result.status).toBe(FriendshipStatus.PENDING);
    });

    it('should throw ConflictException if relationship is blocked', async () => {
      const existing = mockFriendship({ status: FriendshipStatus.BLOCKED });
      const qb = {
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(existing),
      };
      mockRepo.createQueryBuilder.mockReturnValue(qb);

      await expect(
        service.sendRequest({ requesterId: USER_A, addresseeId: USER_B }),
      ).rejects.toThrow(ConflictException);
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // acceptRequest
  // ════════════════════════════════════════════════════════════════════════

  describe('acceptRequest', () => {
    it('should accept a PENDING request as the addressee', async () => {
      const friendship = mockFriendship({ status: FriendshipStatus.PENDING });
      mockRepo.findOne.mockResolvedValue(friendship);
      mockRepo.save.mockImplementation((e: any) => Promise.resolve(e));

      const result = await service.acceptRequest(friendship.id, USER_B);
      expect(result.status).toBe(FriendshipStatus.ACCEPTED);
    });

    it('should reject if caller is not the addressee', async () => {
      const friendship = mockFriendship({ status: FriendshipStatus.PENDING });
      mockRepo.findOne.mockResolvedValue(friendship);

      await expect(
        service.acceptRequest(friendship.id, USER_A), // requester, not addressee
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject if status is not PENDING', async () => {
      const friendship = mockFriendship({ status: FriendshipStatus.ACCEPTED });
      mockRepo.findOne.mockResolvedValue(friendship);

      await expect(
        service.acceptRequest(friendship.id, USER_B),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException for non-existent friendship', async () => {
      mockRepo.findOne.mockResolvedValue(null);

      await expect(
        service.acceptRequest('ghost-id', USER_B),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // rejectRequest
  // ════════════════════════════════════════════════════════════════════════

  describe('rejectRequest', () => {
    it('should reject a PENDING request as the addressee', async () => {
      const friendship = mockFriendship({ status: FriendshipStatus.PENDING });
      mockRepo.findOne.mockResolvedValue(friendship);
      mockRepo.save.mockImplementation((e: any) => Promise.resolve(e));

      const result = await service.rejectRequest(friendship.id, USER_B);
      expect(result.status).toBe(FriendshipStatus.REJECTED);
    });

    it('should reject if caller is not the addressee', async () => {
      const friendship = mockFriendship({ status: FriendshipStatus.PENDING });
      mockRepo.findOne.mockResolvedValue(friendship);

      await expect(
        service.rejectRequest(friendship.id, USER_A),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // removeFriendship
  // ════════════════════════════════════════════════════════════════════════

  describe('removeFriendship', () => {
    it('should allow requester to remove', async () => {
      const friendship = mockFriendship();
      mockRepo.findOne.mockResolvedValue(friendship);
      mockRepo.remove.mockResolvedValue(undefined);

      await service.removeFriendship(friendship.id, USER_A);
      expect(mockRepo.remove).toHaveBeenCalledWith(friendship);
    });

    it('should allow addressee to remove', async () => {
      const friendship = mockFriendship();
      mockRepo.findOne.mockResolvedValue(friendship);
      mockRepo.remove.mockResolvedValue(undefined);

      await service.removeFriendship(friendship.id, USER_B);
      expect(mockRepo.remove).toHaveBeenCalledWith(friendship);
    });

    it('should reject if user is not part of the friendship', async () => {
      const friendship = mockFriendship();
      mockRepo.findOne.mockResolvedValue(friendship);

      const stranger = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';
      await expect(
        service.removeFriendship(friendship.id, stranger),
      ).rejects.toThrow(BadRequestException);
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // getFriendIds
  // ════════════════════════════════════════════════════════════════════════

  describe('getFriendIds', () => {
    it('should return opposite user IDs from accepted friendships', async () => {
      const qb = {
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([
          mockFriendship({ requesterId: USER_A, addresseeId: USER_B, status: FriendshipStatus.ACCEPTED }),
          mockFriendship({
            requesterId: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
            addresseeId: USER_A,
            status: FriendshipStatus.ACCEPTED,
          }),
        ]),
      };
      mockRepo.createQueryBuilder.mockReturnValue(qb);

      const ids = await service.getFriendIds(USER_A);
      expect(ids).toContain(USER_B);
      expect(ids).toContain('f47ac10b-58cc-4372-a567-0e02b2c3d479');
      expect(ids).not.toContain(USER_A);
    });
  });
});
