import { fromNodeHeaders } from 'better-auth/node';
import { StatusCodes } from 'http-status-codes';
import * as z from 'zod';

import { createAuth } from '#lib/auth.js';
import Organization from '#models/organization.js';

export default async function (fastify, opts) {
  fastify.get('/:organizationId', {
    schema: {
      description: 'Returns an organization by id.',
      params: z.object({
        organizationId: z.uuid()
      }),
      response: {
        [StatusCodes.OK]: Organization.ResponseSchema,
        [StatusCodes.FORBIDDEN]: z.null(),
      }
    },
    onRequest: fastify.requireAdmin
  },
  async function (request, reply) {
    const headers = fromNodeHeaders(request.headers);
    const { organizationId } = request.params;
    let data;
    await fastify.prisma.$transaction(async (tx) => {
      const auth = createAuth(tx);
      await tx.organization.addOwner({ organizationId, userId: request.user.id });
      data = await auth.api.getOrganization({
        query: {
          organizationId
        },
        headers
      });
      await tx.organization.removeOwner({ organizationId, userId: request.user.id });
    });
    const org = new Organization(data);
    reply.send(org);
  });
}
