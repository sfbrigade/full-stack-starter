import { fromNodeHeaders } from 'better-auth/node';
import { omit } from 'es-toolkit';
import { StatusCodes } from 'http-status-codes';

import { createAuth } from '#lib/auth.js';
import Organization from '#models/organization.js';

export default async function (fastify) {
  fastify.route({
    method: ['GET', 'POST'],
    url: '/*',
    schema: {
      description: 'Wrapper for Better Auth Organization endpoints, to create the equivalent of a site-wide admin API for Organizations. This is done by wrapping all calls in a transaction, and adding the calling admin as an owner of the organization before the call, then removing the ownership after.'
    },
    onRequest: fastify.requireAdmin,
    async handler (request, reply) {
      if (!(request.params['*']?.startsWith('organization/') ?? false)) {
        reply.status(StatusCodes.NOT_FOUND);
        return reply.send(null);
      }
      console.log('!!! here', request.method);

      // Construct request URL
      const url = new URL(request.url, `http://${request.headers.host}`);

      // Convert Fastify headers to standard Headers object
      const headers = fromNodeHeaders(request.headers);

      // Create Fetch API-compatible request
      const req = new Request(url.toString(), {
        method: request.method,
        headers,
        ...(request.body ? { body: JSON.stringify(request.body) } : {}),
      });

      let organizationId;
      if (request.method === 'GET') {
        ({ organizationId } = request.query);
      } else if (request.method === 'POST') {
        ({ organizationId } = request.body ?? {});
      }

      // Process authentication request
      let response;
      let data;
      await fastify.prisma.$transaction(async (tx) => {
        const auth = createAuth(tx, '/api/admin');
        if (organizationId) {
          await tx.organization.addOwner({ organizationId, userId: request.user.id });
        }
        let org;
        if (request.params['*'] === 'organization/create') {
          org = new Organization();
        } else if (request.params['*'] === 'organization/get-organization') {
          org = new Organization(tx.organization.findUnique({ where: { id: organizationId } }));
        }
        try {
          response = await auth.handler(req);
          if (request.params['*'] === 'organization/create' ||
            request.params['*'] === 'organization/get-organization') {
            data = response.body ? await response.json() : null;
            if (data) {
              if (!organizationId) {
                ({ id: organizationId } = data);
              }
              if (request.method === 'GET') {
                org = new Organization(data);
              } else if (request.method === 'POST') {
                org.update(omit(data, ['logo']));
                const handler = org.setAsset('logo', data['logo']);
                await handler?.();
              }
              data = JSON.stringify(org.toJSON());
            }
          } else {
            data = response.body ? await response.text() : null;
          }
        } finally {
          if (organizationId) {
            await tx.organization.removeOwner({ organizationId, userId: request.user.id });
          }
        }
      });

      // Forward response to client
      reply.status(response.status);
      response.headers.forEach((value, key) => reply.header(key, value));
      return reply.send(data);
    }
  });
}
