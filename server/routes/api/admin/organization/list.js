import { StatusCodes } from 'http-status-codes';
import * as z from 'zod';

import Organization from '#models/organization.js';

export default async function (fastify, opts) {
  fastify.get('/list', {
    schema: {
      description: 'Returns a paginated list of all Organizations. This is implemented as a direct query, as the Better Auth client only lists Organizations owned by the calling user.',
      querystring: z.object({
        offset: z.coerce.number().optional(),
        limit: z.coerce.number().optional(),
      }),
      response: {
        [StatusCodes.OK]: z.object({
          organizations: z.array(Organization.ResponseSchema),
          total: z.coerce.number(),
          offset: z.coerce.number().optional(),
          limit: z.coerce.number().optional()
        }),
        [StatusCodes.FORBIDDEN]: z.null(),
      }
    },
    onRequest: fastify.requireAdmin
  },
  async function (request, reply) {
    const { offset = '0', limit = '100' } = request.query;
    const options = {
      limit,
      offset,
      orderBy: [
        { name: 'asc' },
      ]
    };
    const { records, total } = await fastify.prisma.organization.paginate(options);
    reply.send({
      organizations: records.map((data) => new Organization(data)),
      total,
      offset,
      limit
    });
  });
}
