import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { createAuthMiddleware, APIError } from 'better-auth/api';
import Fastify from 'fastify';

import { prisma } from '#prisma/client.js';
import { User } from '#models/user.js';

export function createAuth (prisma) {
  return betterAuth({
    // Database configuration
    advanced: {
      database: {
        // Disable ID generation to allow database to generate UUIDs
        generateId: false
      },
    },
    database: prismaAdapter(prisma, {
      provider: 'postgresql'
    }),
    // Adjust model names to Prisma conventions
    user: {
      modelName: 'User',
      additionalFields: {
        firstName: {
          type: 'string',
          required: true
        },
        lastName: {
          type: 'string',
          required: true
        },
        isAdmin: {
          type: 'boolean',
          input: false
        },
        deactivatedAt: {
          type: 'date',
          input: false
        }
      }
    },
    session: {
      modelName: 'Session'
    },
    account: {
      modelName: 'Account'
    },
    verification: {
      modelName: 'Verification'
    },
    onAPIError: {
      throw: true
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/sign-up/email') {
          const result = User.SignUpSchema.safeParse(ctx.body);
          if (result.success) {
            const { firstName, lastName, email } = ctx.body;
            if (await prisma.user.findUnique({ where: { email } })) {
              const error = Fastify.errorCodes.FST_ERR_VALIDATION();
              error.validation = [{
                params: {
                  issue: {
                    path: ['email'],
                    message: 'Email already registered',
                  }
                }
              }];
              throw error;
            }
            return { context: { body: { ...ctx.body, name: `${firstName} ${lastName}`.trim() } } };
          }
          const error = Fastify.errorCodes.FST_ERR_VALIDATION();
          error.validation = result.error.issues.map((issue) => ({ params: { issue } }));
          throw error;
        } else if (ctx.path === '/sign-in/email') {
          const result = await ctx.context.internalAdapter.findUserByEmail(ctx.body?.email ?? '');
          if (result?.user.deactivatedAt) {
            // Hash password to prevent timing attacks from revealing valid email addresses
            // By hashing passwords for invalid emails, we ensure consistent response times
            await ctx.context.password.hash(ctx.body?.password ?? '');
            throw APIError.from('UNAUTHORIZED', {
              message: 'Account is deactivated',
            });
          }
        }
      }),
    },
    trustedOrigins: [
      process.env.BASE_URL,
      process.env.BETTER_AUTH_URL
    ],
    emailAndPassword: {
      enabled: true
    }
  });
}

export const auth = createAuth(prisma);
