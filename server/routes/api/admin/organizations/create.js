import { omit } from 'es-toolkit';
import { fromNodeHeaders } from 'better-auth/node';
import { StatusCodes } from 'http-status-codes';

import { createAuth } from '#lib/auth.js';
import { Organization } from '#models/organization.js';

export default async function (fastify, opts) {
  fastify.post('/',
    {
      schema: {
        description: 'Creates an new Organization.',
        body: Organization.AttributesSchema,
        response: {
          [StatusCodes.OK]: Organization.ResponseSchema,
        },
      }
    },
    async function (request, reply) {
      const headers = fromNodeHeaders(request.headers);
      const { name, slug, logo, metadata } = request.body;
      let data;
      await fastify.prisma.$transaction(async (tx) => {
        const auth = createAuth(tx);
        data = await auth.api.createOrganization({
          body: {
            name,
            slug,
            logo,
            metadata,
          },
          headers
        });
        await tx.organization.removeOwner({ organizationId: data.id, userId: request.user.id });
      });
      const org = new Organization(omit(data, ['logo']));
      const handler = org.setAsset('logo', logo);
      await handler?.();
      reply.send(org);
    });
}
