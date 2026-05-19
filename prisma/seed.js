/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require('@prisma/client');
const crypto = require('node:crypto');

const prisma = new PrismaClient();


function hashPassword(password, salt) {
  // match scrypt usage in the app: scryptSync(password, salt, 64) — keylen must match login/route.ts
  const derived = crypto.scryptSync(password, salt, 64);
  return `${salt.toString('hex')}:${derived.toString('hex')}`;
}

async function main() {
  const email = process.env.SEED_EMAIL || 'test@example.com';
  const password = process.env.SEED_PASSWORD || 'password123';

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    await prisma.user.update({
      where: { email },
      data: { isAdmin: true },
    });
    console.log('Updated existing user to Admin:', email);
    return;
  }

  const salt = crypto.randomBytes(16);
  const passwordHash = hashPassword(password, salt);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      isAdmin: true,
    },
  });

  console.log('Created test user:', user.email);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
