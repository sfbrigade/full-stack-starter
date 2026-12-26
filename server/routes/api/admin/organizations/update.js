import { fromNodeHeaders } from 'better-auth/node';
import { StatusCodes } from 'http-status-codes';
import * as z from 'zod';

import { createAuth } from '#lib/auth.js';
import { Organization } from '#models/organization.js';

export default async function (fastify, opts) {
  fastify.patch('/:organizationId',
    {
      schema: {
        description: 'Updates an Organization.',
        params: z.object({
          organizationId: z.uuid()
        }),
        body: Organization.UpdateSchema,
        response: {
          [StatusCodes.OK]: Organization.ResponseSchema,
        },
      }
    },
    async function (request, reply) {
      const headers = fromNodeHeaders(request.headers);
      const { organizationId } = request.params;
      const { name, slug, logo, metadata } = request.body;
      let org;
      await fastify.prisma.$transaction(async (tx) => {
        const auth = createAuth(tx);
        await tx.organization.addOwner({ organizationId, userId: request.user.id });
        let data = await auth.api.getOrganization({
          query: {
            organizationId
          },
          headers
        });
        org = new Organization(data);
        data = await auth.api.updateOrganization({
          body: {
            data: {
              name,
              slug,
              logo,
              metadata: metadata ?? undefined,
            },
            organizationId
          },
          headers
        });
        await tx.organization.removeOwner({ organizationId: data.id, userId: request.user.id });
      });
      org.update({ name, slug, metadata });
      const handler = org.setAsset('logo', logo);
      await handler?.();
      reply.send(org);
    });
}
