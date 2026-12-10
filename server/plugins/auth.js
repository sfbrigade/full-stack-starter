import { fromNodeHeaders } from 'better-auth/node';
import fastifyCors from '@fastify/cors';
import fp from 'fastify-plugin';
import { StatusCodes } from 'http-status-codes';

import { auth } from '#lib/auth.js';
import { User } from '#models/user.js';

export default fp(async function (fastify) {
  // Configure CORS policies
  fastify.register(fastifyCors, {
    origin: process.env.BASE_URL,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With'
    ],
    credentials: true,
    maxAge: 86400
  });
  // Mount authentication handler after CORS registration

  fastify.decorate('auth', auth);
  // add a session and user object reference to the request instance
  fastify.decorateRequest('session', null);
  fastify.decorateRequest('user', null);
  // add a hook to check for a signed in user on every request
  fastify.addHook('onRequest', async (request) => {
    const session = await fastify.auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });
    request.session = session;
    request.user = session?.user ? new User(session.user) : undefined;
  });

  const requireUser = (isAdmin) => {
    return async (request, reply) => {
      if (!request.user) {
        return reply.code(StatusCodes.UNAUTHORIZED).send();
      }
      if (!request.user.isActive) {
        return reply.code(StatusCodes.FORBIDDEN).send();
      }
      if (isAdmin && !request.user.isAdmin) {
        return reply.code(StatusCodes.FORBIDDEN).send();
      }
    };
  };

  // onRequest handler to be used to ensure a user is logged in
  fastify.decorate('requireUser', requireUser(false));
  fastify.decorate('requireAdmin', requireUser(true));
});
