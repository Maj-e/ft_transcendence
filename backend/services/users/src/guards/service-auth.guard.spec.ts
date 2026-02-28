// backend/services/users/src/guards/service-auth.guard.spec.ts
//
// Unit tests for ServiceAuthGuard — validates inter-service authentication.
// This guard is identical across users, friends, and player services.

import { ForbiddenException } from '@nestjs/common';
import { ServiceAuthGuard } from './service-auth.guard';

describe('ServiceAuthGuard', () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  afterAll(() => {
    process.env = ORIGINAL_ENV;
  });

  function createMockContext(headerValue?: string): any {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          headers: headerValue !== undefined
            ? { 'x-service-secret': headerValue }
            : {},
        }),
      }),
    };
  }

  it('should allow request with matching secret', () => {
    process.env.INTERNAL_SERVICE_SECRET = 'super-secret-123';
    const guard = new ServiceAuthGuard();
    const ctx = createMockContext('super-secret-123');

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('should reject request with wrong secret', () => {
    process.env.INTERNAL_SERVICE_SECRET = 'super-secret-123';
    const guard = new ServiceAuthGuard();
    const ctx = createMockContext('wrong-secret');

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('should reject request with missing header', () => {
    process.env.INTERNAL_SERVICE_SECRET = 'super-secret-123';
    const guard = new ServiceAuthGuard();
    const ctx = createMockContext(undefined);

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('should reject request with empty header', () => {
    process.env.INTERNAL_SERVICE_SECRET = 'super-secret-123';
    const guard = new ServiceAuthGuard();
    const ctx = createMockContext('');

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('should FAIL CLOSED when INTERNAL_SERVICE_SECRET is not set', () => {
    delete process.env.INTERNAL_SERVICE_SECRET;
    const guard = new ServiceAuthGuard();
    const ctx = createMockContext('anything');

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });
});
