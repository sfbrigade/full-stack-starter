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
      },
      organization: {
        async addOwner ({ organizationId, userId }) {
          const context = Prisma.getExtensionContext(this);
          const data = await context.$parent.user.findUnique({ where: { id: userId } });
          if (data?.role?.split(',').includes('admin')) {
            await context.$parent.member.upsert({
              where: {
                userId_organizationId: {
                  userId,
                  organizationId,
                }
              },
              update: {
                role: 'owner'
              },
              create: {
                userId,
                organizationId,
                role: 'owner'
              }
            });
          }
        },
        async removeOwner ({ organizationId, userId }) {
          const context = Prisma.getExtensionContext(this);
          const data = await context.$parent.user.findUnique({ where: { id: userId } });
          if (data?.role?.split(',').includes('admin')) {
            await context.$parent.member.delete({ where: { userId_organizationId: { userId, organizationId } } });
          }
        },
      }
    }
  });
}

export const prisma = createClient(process.env.DATABASE_URL);

export default prisma;
