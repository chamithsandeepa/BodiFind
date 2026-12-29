process.env.DATABASE_URL =
  process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/bodifind';
process.env.AUTH_ACCESS_TOKEN_SECRET =
  process.env.AUTH_ACCESS_TOKEN_SECRET || 'test-access-token-secret-minimum-32-chars-ok';
process.env.AUTH_REFRESH_TOKEN_SECRET =
  process.env.AUTH_REFRESH_TOKEN_SECRET || 'test-refresh-token-secret-minimum-32-chars-ok';
process.env.NODE_ENV = 'test';

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import cookieParser from 'cookie-parser';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/http-exception.filter';
import { PrismaService } from '../src/database/prisma.service';

describe('BodiFind API Security & Contract (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const builder = Test.createTestingModule({
      imports: [AppModule],
    });

    if (!process.env.E2E_WITH_DB) {
      builder.overrideProvider(PrismaService).useValue({
        $connect: jest.fn(),
        $disconnect: jest.fn(),
        checkHealth: jest.fn().mockResolvedValue({ connected: false, postgis: false }),
      });
    }

    const moduleFixture: TestingModule = await builder.compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  it('GET /api/v1/property-types returns supported Sri Lankan accommodation types', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/property-types').expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(7);
  });

  it('GET /api/v1/owner/properties rejects unauthenticated requests with 401', async () => {
    await request(app.getHttpServer()).get('/api/v1/owner/properties').expect(401);
  });

  it('GET /api/v1/admin/overview rejects unauthenticated requests with 401', async () => {
    await request(app.getHttpServer()).get('/api/v1/admin/overview').expect(401);
  });

  it('GET /api/v1/me/favourites rejects unauthenticated requests with 401', async () => {
    await request(app.getHttpServer()).get('/api/v1/me/favourites').expect(401);
  });

  it('POST /api/v1/auth/register validates email and password complexity', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ fullName: 'A', email: 'not-an-email', password: 'short', role: 'ADMIN' })
      .expect(400);
    expect(res.body.success).toBe(false);
  });
});
