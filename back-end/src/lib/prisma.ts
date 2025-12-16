import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { env } from '@/env';

const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
  pool: {
    max: 100, // Máximo de conexões no pool (aumentado para suportar mais concorrência)
    min: 10, // Mínimo de conexões ativas
    idleTimeoutMillis: 30000, // Timeout para conexões ociosas
  },
});

export const prisma = new PrismaClient({ adapter });
