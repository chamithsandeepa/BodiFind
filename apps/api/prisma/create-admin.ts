import { PrismaClient, UserRole, AccountStatus } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  const fullName = process.env.ADMIN_BOOTSTRAP_NAME?.trim() || 'BodiFind Administrator';

  if (!email || !password) {
    throw new Error(
      'Missing ADMIN_BOOTSTRAP_EMAIL or ADMIN_BOOTSTRAP_PASSWORD environment variables. Refusing to create an admin with hardcoded credentials.',
    );
  }

  if (password.length < 12) {
    throw new Error('ADMIN_BOOTSTRAP_PASSWORD must be at least 12 characters long.');
  }

  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin user ${email} already exists (id: ${existing.id}). Skipping creation.`);
    return;
  }

  const admin = await prisma.user.create({
    data: {
      email,
      fullName,
      passwordHash,
      role: UserRole.ADMIN,
      status: AccountStatus.ACTIVE,
      emailVerifiedAt: new Date(),
    },
    select: { id: true, email: true, role: true, status: true },
  });

  await prisma.adminAuditLog.create({
    data: {
      actorId: admin.id,
      action: 'ADMIN_BOOTSTRAPPED',
      entityType: 'USER',
      entityId: admin.id,
      reason: 'Initial administrator account created via CLI bootstrap script',
    },
  });

  console.log(`Created initial administrator account: ${admin.email} (${admin.id})`);
}

main()
  .catch((err) => {
    console.error('Admin bootstrap failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
