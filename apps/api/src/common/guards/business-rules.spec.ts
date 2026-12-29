import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PropertyStatus, ReportStatus, UserRole } from '@prisma/client';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  canAdminTransition,
  canOwnerTransition,
  canTransitionReportStatus,
  formatLkr,
  IMAGE_CONSTRAINTS,
  propertyInputSchema,
  slugify,
} from '@bodifind/contracts';
import { RolesGuard } from './roles.guard';
import { PropertiesService } from '../../modules/properties/properties.service';
import type { PrismaService } from '../../database/prisma.service';
import type { SpatialPropertiesRepository } from '../../database/spatial-properties.repository';

describe('BodiFind Business Rules & Security', () => {
  describe('LKR formatting, slugs, and safe contact URLs', () => {
    it('formats positive integers as Sri Lankan Rupees', () => {
      expect(formatLkr(18500)).toContain('18,500');
      expect(formatLkr(null)).toBe('Not specified');
    });

    it('normalizes Sri Lankan phone numbers into tel: and wa.me URLs', () => {
      expect(buildTelUrl('0771234567')).toBe('tel:+94771234567');
      const wa = buildWhatsAppUrl('077 123 4567', 'Room near Kelaniya & University');
      expect(wa).toContain('https://wa.me/94771234567?text=');
      expect(wa).toContain(encodeURIComponent('Room near Kelaniya & University'));
    });

    it('generates clean URL-safe slugs', () => {
      expect(slugify('Spacious Room Near Kelaniya Uni!')).toBe('spacious-room-near-kelaniya-uni');
    });
  });

  describe('Property & Report validation', () => {
    const validPayload = {
      title: 'Clean single room near Kelaniya University',
      description: 'Quiet upstairs single room with study desk, fan, and separate entrance.',
      propertyType: 'BOARDING_ROOM' as const,
      roomType: 'SINGLE' as const,
      monthlyRentLkr: 18000,
      depositLkr: 18000,
      locationId: '11111111-1111-4111-8111-111111111111',
      publicAddressNote: 'Near Dalugama junction',
      genderSuitability: 'STUDENTS_ONLY' as const,
      availableRooms: 2,
      bathroomType: 'ATTACHED' as const,
      furnishing: 'FURNISHED' as const,
      meals: 'OPTIONAL' as const,
      parking: 'BIKE' as const,
      facilityIds: [],
    };

    it('accepts a valid listing input', () => {
      expect(propertyInputSchema.safeParse(validPayload).success).toBe(true);
    });

    it('rejects zero or negative monthly rent', () => {
      expect(propertyInputSchema.safeParse({ ...validPayload, monthlyRentLkr: 0 }).success).toBe(false);
      expect(propertyInputSchema.safeParse({ ...validPayload, monthlyRentLkr: -5000 }).success).toBe(false);
    });

    it('rejects negative deposit or negative available rooms', () => {
      expect(propertyInputSchema.safeParse({ ...validPayload, depositLkr: -100 }).success).toBe(false);
      expect(propertyInputSchema.safeParse({ ...validPayload, availableRooms: -1 }).success).toBe(false);
    });

    it('enforces image limits and allowed formats', () => {
      expect(IMAGE_CONSTRAINTS.MAX_IMAGES_PER_PROPERTY).toBe(12);
      expect(IMAGE_CONSTRAINTS.MAX_FILE_SIZE_BYTES).toBe(8 * 1024 * 1024);
      expect(IMAGE_CONSTRAINTS.ALLOWED_MIME_TYPES).not.toContain('image/svg+xml');
    });
  });

  describe('Status transition state machines', () => {
    it('prevents owners from submitting already-approved or suspended listings', () => {
      expect(canOwnerTransition('submit', PropertyStatus.DRAFT)).toBe(true);
      expect(canOwnerTransition('submit', PropertyStatus.CHANGES_REQUESTED)).toBe(true);
      expect(canOwnerTransition('submit', PropertyStatus.APPROVED)).toBe(false);
      expect(canOwnerTransition('submit', PropertyStatus.SUSPENDED)).toBe(false);
    });

    it('allows admins to approve/reject pending review listings but not deleted ones', () => {
      expect(canAdminTransition(PropertyStatus.PENDING_REVIEW, PropertyStatus.APPROVED)).toBe(true);
      expect(canAdminTransition(PropertyStatus.PENDING_REVIEW, PropertyStatus.REJECTED)).toBe(true);
      expect(canAdminTransition(PropertyStatus.DELETED, PropertyStatus.APPROVED)).toBe(false);
    });

    it('enforces report status transitions', () => {
      expect(canTransitionReportStatus(ReportStatus.OPEN, ReportStatus.UNDER_REVIEW)).toBe(true);
      expect(canTransitionReportStatus(ReportStatus.UNDER_REVIEW, ReportStatus.RESOLVED)).toBe(true);
      expect(canTransitionReportStatus(ReportStatus.RESOLVED, ReportStatus.OPEN)).toBe(false);
    });
  });

  describe('RolesGuard RBAC enforcement', () => {
    function createMockContext(role: UserRole): ExecutionContext {
      return {
        getHandler: () => ({}),
        getClass: () => ({}),
        switchToHttp: () => ({
          getRequest: () => ({ user: { id: 'u1', email: 'test@example.com', role, fullName: 'Test' } }),
        }),
      } as unknown as ExecutionContext;
    }

    it('blocks SEEKER from accessing OWNER or ADMIN routes', () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue([UserRole.OWNER]),
      } as unknown as Reflector;
      const guard = new RolesGuard(reflector);
      expect(() => guard.canActivate(createMockContext(UserRole.SEEKER))).toThrow(
        ForbiddenException,
      );
      expect(guard.canActivate(createMockContext(UserRole.OWNER))).toBe(true);
    });

    it('blocks OWNER from accessing ADMIN routes', () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue([UserRole.ADMIN]),
      } as unknown as Reflector;
      const guard = new RolesGuard(reflector);
      expect(() => guard.canActivate(createMockContext(UserRole.OWNER))).toThrow(
        ForbiddenException,
      );
      expect(guard.canActivate(createMockContext(UserRole.ADMIN))).toBe(true);
    });
  });

  describe('Ownership verification', () => {
    it('prevents Owner A from modifying Owner B property', async () => {
      const mockPrisma = {
        property: {
          findFirst: jest.fn().mockResolvedValue({
            id: 'prop-1',
            ownerId: 'owner-B',
            status: PropertyStatus.DRAFT,
            availableRooms: 1,
            latitude: null,
            longitude: null,
          }),
        },
      } as unknown as PrismaService;
      const mockSpatial = {} as SpatialPropertiesRepository;
      const service = new PropertiesService(mockPrisma, mockSpatial);

      await expect(
        service.updateOwnerProperty('owner-A', 'prop-1', { title: 'Tampered listing title' }),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
