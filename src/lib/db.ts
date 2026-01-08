// ========================================
// Salt Lake Soaring - Database Client
// ========================================

import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pool: Pool | undefined;
};

// Check if database is configured
const DATABASE_URL = process.env.DATABASE_URL;
const isDatabaseConfigured = Boolean(DATABASE_URL && DATABASE_URL.startsWith('postgresql'));

function createPrismaClient(): PrismaClient | null {
  if (!isDatabaseConfigured) {
    console.warn('DATABASE_URL not configured - database operations will fail');
    return null;
  }

  const pool = new Pool({
    connectionString: DATABASE_URL,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

  // Store pool reference for potential cleanup
  globalForPrisma.pool = pool;

  const adapter = new PrismaPg(pool);

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });
}

const prismaClient = globalForPrisma.prisma ?? createPrismaClient();

// Helper to check if database is available
export const isDbAvailable = isDatabaseConfigured && prismaClient !== null;

// Create a proxy that throws clear errors when database is not configured
// This prevents cryptic "Cannot read property of null" errors
function createUnavailableProxy(): PrismaClient {
  const handler: ProxyHandler<object> = {
    get(_, prop) {
      // Allow checking these properties without throwing
      if (prop === 'then' || prop === Symbol.toStringTag) {
        return undefined;
      }
      throw new Error(
        `Database is not configured. Cannot access prisma.${String(prop)}. ` +
          'Please set DATABASE_URL environment variable.'
      );
    },
  };
  return new Proxy({}, handler) as PrismaClient;
}

// Export prisma - either real client or proxy that throws helpful errors
export const prisma: PrismaClient = prismaClient ?? createUnavailableProxy();

if (process.env.NODE_ENV !== 'production' && prismaClient) {
  globalForPrisma.prisma = prismaClient;
}
