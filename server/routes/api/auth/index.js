import { fromNodeHeaders } from 'better-auth/node';
import { StatusCodes } from 'http-status-codes';

export default async function (fastify, opts) {
  fastify.route({
    method: ['GET', 'POST'],
    url: '/*',
    async handler (request, reply) {
      try {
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

        // Process authentication request
        const response = await fastify.auth.handler(req);

        // Forward response to client
        reply.status(response.status);
        response.headers.forEach((value, key) => reply.header(key, value));
        return reply.send(response.body ? await response.text() : null);
      } catch (error) {
        console.log(error);
        fastify.log.error('Authentication Error:', error);
        return reply.status(StatusCodes.INTERNAL_SERVER_ERROR).send({
          error: 'Internal authentication error',
          code: 'AUTH_FAILURE'
        });
      }
    }
  });
}
