import { fromNodeHeaders } from 'better-auth/node';

export default async function (fastify) {
  fastify.route({
    method: ['GET', 'POST'],
    url: '/*',
    schema: {
      description: `Better Auth API endpoints.\n\nIn the upper left corner, switch from **${process.env.VITE_SITE_TITLE}** to **Better Auth** for documentation.`
    },
    async handler (request, reply) {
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
    }
  });
}
