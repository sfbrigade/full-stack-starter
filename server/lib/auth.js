import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { createAuthMiddleware, APIError } from 'better-auth/api';

import { prisma } from '#prisma/client.js';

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
          required: true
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
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/sign-in/email') {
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
