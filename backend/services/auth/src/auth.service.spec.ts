// backend/services/auth/src/auth.service.spec.ts
//
// Unit tests for AuthService — covers JWT generation, data transformation,
// OAuth helpers, and ChangePasswordDto validation.

import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { AuthService, AuthenticatedUser } from './auth.service';

// ── Mock JwtService ─────────────────────────────────────────────────────────

const mockJwtService = {
  sign: jest.fn().mockReturnValue('mock-jwt-token'),
  verify: jest.fn(),
};

// ── Helper: build a mock AuthenticatedUser ──────────────────────────────────

function mockUser(overrides: Partial<AuthenticatedUser> = {}): AuthenticatedUser {
  return {
    accountId: 'a1b2c3d4-e5f6-4a7b-8c9d-e0f1a2b3c4d5',
    login: 'testuser',
    email: 'test@student.42.fr',
    imageUrl: 'https://cdn.intra.42.fr/test.jpg',
    isStaff: false,
    isNew: false,
    registrationComplete: true,
    ...overrides,
  };
}

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(mockJwtService as unknown as JwtService);
  });

  // ════════════════════════════════════════════════════════════════════════
  // JWT GENERATION
  // ════════════════════════════════════════════════════════════════════════

  describe('generateJwt', () => {
    it('should generate a JWT with correct payload for a regular player', () => {
      const user = mockUser();
      service.generateJwt(user);

      expect(mockJwtService.sign).toHaveBeenCalledWith({
        sub: user.accountId,
        login: user.login,
        role: 'PLAYER',
        registrationComplete: true,
      });
    });

    it('should set role=ADMIN when isStaff is true', () => {
      const user = mockUser({ isStaff: true });
      service.generateJwt(user);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'ADMIN' }),
      );
    });

    it('should set registrationComplete=false for new users', () => {
      const user = mockUser({ registrationComplete: false, isNew: true });
      service.generateJwt(user);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        expect.objectContaining({ registrationComplete: false }),
      );
    });
  });

  describe('generateRefreshJwt', () => {
    it('should generate a refresh token with sub and type=refresh', () => {
      const user = mockUser();
      service.generateRefreshJwt(user);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        { sub: user.accountId, type: 'refresh' },
        expect.objectContaining({ expiresIn: expect.any(String) }),
      );
    });
  });

  describe('verifyRefreshJwt', () => {
    it('should return payload for a valid refresh token', () => {
      mockJwtService.verify.mockReturnValue({ sub: 'user-123', type: 'refresh' });
      const result = service.verifyRefreshJwt('valid-refresh-token');
      expect(result.sub).toBe('user-123');
    });

    it('should throw UnauthorizedException for a non-refresh token', () => {
      mockJwtService.verify.mockReturnValue({ sub: 'user-123', type: 'access' });
      expect(() => service.verifyRefreshJwt('access-token')).toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException when verify fails', () => {
      mockJwtService.verify.mockImplementation(() => { throw new Error('expired'); });
      expect(() => service.verifyRefreshJwt('expired-token')).toThrow(
        UnauthorizedException,
      );
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // toPublicUser
  // ════════════════════════════════════════════════════════════════════════

  describe('toPublicUser', () => {
    it('should return only public fields', () => {
      const user = mockUser();
      const pub = service.toPublicUser(user);

      expect(pub).toEqual({
        id: user.accountId,
        login: user.login,
        email: user.email,
        imageUrl: user.imageUrl,
      });
      // Must NOT leak sensitive fields
      expect(pub).not.toHaveProperty('isStaff');
      expect(pub).not.toHaveProperty('isNew');
      expect(pub).not.toHaveProperty('registrationComplete');
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // DATA TRANSFORMATION (42 API → Accounts payload)
  // ════════════════════════════════════════════════════════════════════════

  describe('transformFtUser', () => {
    const rawFtUser: any = {
      id: 12345,
      login: 'jdoe',
      email: 'jdoe@student.42.fr',
      first_name: 'John',
      last_name: 'Doe',
      usual_full_name: 'John Doe',
      displayname: 'Johnny',
      pool_year: '2023',
      pool_month: 'july',
      wallet: 100,
      correction_point: 10,
      'staff?': false,
      image: { link: 'https://42.jpg', versions: { medium: 'https://42-medium.jpg' } },
      cursus_users: [
        { cursus_id: 21, level: 4.2 },
        { cursus_id: 1, level: 1.0 },
      ],
      projects_users: [
        { 'validated?': true, final_mark: 100, marked_at: '2024-01-01', project: { id: 1, name: 'Libft', slug: 'libft' } },
        { 'validated?': false, final_mark: 0, marked_at: null, project: { id: 2, name: 'ft_printf', slug: 'ft-printf' } },
        { 'validated?': true, final_mark: 80, marked_at: null, project: { id: 3, name: 'GNL', slug: 'gnl' } },
      ],
    };

    it('should extract ftId, login, email, imageUrl', () => {
      const result = service.transformFtUser(rawFtUser);
      expect(result.ftId).toBe(12345);
      expect(result.login).toBe('jdoe');
      expect(result.email).toBe('jdoe@student.42.fr');
      expect(result.imageUrl).toBe('https://42-medium.jpg');
    });

    it('should extract cursusLevel from cursus_id=21', () => {
      const result = service.transformFtUser(rawFtUser);
      expect(result.profileData.cursusLevel).toBe(4.2);
    });

    it('should filter only validated projects into approvedProjects', () => {
      const result = service.transformFtUser(rawFtUser);
      expect(result.profileData.approvedProjects).toHaveLength(2);
      expect(result.profileData.approvedProjects[0].slug).toBe('libft');
      expect(result.profileData.approvedProjects[1].slug).toBe('gnl');
    });

    it('should build projectScores from all projects with final_mark', () => {
      const result = service.transformFtUser(rawFtUser);
      expect(result.profileData.projectScores['libft']).toBe(100);
      expect(result.profileData.projectScores['ft-printf']).toBe(0);
      expect(result.profileData.projectScores['gnl']).toBe(80);
    });

    it('should initialize coalition fields as null', () => {
      const result = service.transformFtUser(rawFtUser);
      expect(result.profileData.coalition).toBeNull();
      expect(result.profileData.coalitionColor).toBeNull();
    });

    it('should prefer usual_full_name over displayname', () => {
      const result = service.transformFtUser(rawFtUser);
      expect(result.profileData.displayName).toBe('John Doe');
    });

    it('should fallback to displayname if usual_full_name is null', () => {
      const noUsual = { ...rawFtUser, usual_full_name: null };
      const result = service.transformFtUser(noUsual);
      expect(result.profileData.displayName).toBe('Johnny');
    });

    it('should fallback to link if medium version is missing', () => {
      const noMedium = { ...rawFtUser, image: { link: 'https://fallback.jpg', versions: {} } };
      const result = service.transformFtUser(noMedium);
      expect(result.imageUrl).toBe('https://fallback.jpg');
    });

    it('should handle null image gracefully', () => {
      const noImage = { ...rawFtUser, image: null };
      const result = service.transformFtUser(noImage);
      expect(result.imageUrl).toBeNull();
    });
  });

  // ════════════════════════════════════════════════════════════════════════
  // getAuthorizationUrl
  // ════════════════════════════════════════════════════════════════════════

  describe('getAuthorizationUrl', () => {
    it('should include state parameter when provided', () => {
      const url = service.getAuthorizationUrl('test-state-123');
      expect(url).toContain('state=test-state-123');
    });

    it('should not include state parameter when not provided', () => {
      const url = service.getAuthorizationUrl();
      expect(url).not.toContain('state=');
    });

    it('should include client_id and redirect_uri', () => {
      const url = service.getAuthorizationUrl();
      expect(url).toContain('client_id=');
      expect(url).toContain('redirect_uri=');
      expect(url).toContain('response_type=code');
      expect(url).toContain('scope=public');
    });
  });
});
