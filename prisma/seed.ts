import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const passwordHash = await bcrypt.hash('demo123456', 10);

  const user = await prisma.user.upsert({
    where: { email: 'demo@goldcalc.com' },
    update: {},
    create: {
      email: 'demo@goldcalc.com',
      passwordHash,
      customer: {
        create: {
          clientId: 'gc_demo123',
          businessName: 'Demo Gold Buyers',
          tier: 'pro',
          subscriptionActive: true,
          settings: {
            create: {
              allowedDomain: 'localhost',
              logoUrl: 'https://via.placeholder.com/200x60/d4af37/0a0a0a?text=Demo+Gold',
              contactUrl: 'https://example.com/contact',
              bgColor: '#0a0a0a',
              cardBgColor: '#1a1a1a',
              accentColor: '#d4af37',
              textPrimaryColor: '#ffffff',
              textSecondaryColor: '#a0a0a0',
              defaultCurrency: 'USD',
              defaultLanguage: 'en',
              defaultDiscountPercent: 20,
              karatOverrides: {
                '24k': 15,
                '18k': 22,
              },
            },
          },
        },
      },
    },
    include: { customer: true },
  });

  console.log('✅ Demo user created:');
  console.log('   Email: demo@goldcalc.com');
  console.log('   Password: demo123456');
  console.log('   Client ID:', user.customer?.clientId);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
