import { PrismaPg } from '@prisma/adapter-pg';

import { Prisma, PrismaClient } from '../dist/prisma/generated/prisma/client.js';

export { Prisma, PrismaPg, PrismaClient };

export function createClient (connectionString) {
  const adapter = new PrismaPg({
    connectionString,
  });
  return new PrismaClient({
    adapter
  }).$extends({
    name: 'paginate',
    model: {
      $allModels: {
        async paginate ({ offset, limit, include, ...options }) {
          const take = parseInt(limit, 10);
          const skip = parseInt(offset, 10);
          const context = Prisma.getExtensionContext(this);
          const total = await context.count(options);
          const records = await context.findMany({
            ...options,
            include,
            skip,
            take
          });
          return { records, total };
        }
      }
    }
  });
}

export const prisma = createClient(process.env.DATABASE_URL);

export default prisma;
