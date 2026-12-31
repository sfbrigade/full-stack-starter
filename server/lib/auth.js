import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { createAuthMiddleware, getSessionFromCtx, isAPIError } from 'better-auth/api';
import { admin, customSession, openAPI, organization } from 'better-auth/plugins';
import Fastify from 'fastify';

import mailer from '#lib/mailer.js';
import { prisma } from '#prisma/client.js';
import { User } from '#models/user.js';

export function createAuth (prisma, basePath) {
  const options = {
    basePath,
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
    // Adjust core model names to Prisma conventions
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
        }
      },
      changeEmail: {
        enabled: true
      },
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
    // Throw errors encountered in API so default Fastify error handler can handle
    onAPIError: {
      throw: true
    },
    // Hooks for custom logic
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/sign-up/email') {
          // Perform our own sign up validation and return our standard Fastify payloiad
          let result = User.SignUpSchema.safeParse(ctx.body);
          const { firstName, lastName, email } = ctx.body;
          if (await prisma.user.findUnique({ where: { email } })) {
            result = result || {};
            result.error = result.error || {};
            result.error.issues = result.error.issues || [];
            result.error.issues.push({
              path: ['email'],
              message: 'Email already registered',
            });
            result.success = false;
          }
          if (result.success) {
            return { context: { body: { ...ctx.body, name: `${firstName} ${lastName}`.trim() } } };
          }
          const error = Fastify.errorCodes.FST_ERR_VALIDATION();
          error.validation = result.error.issues.map((issue) => ({ params: { issue } }));
          throw error;
        } else if (ctx.path === '/update-user') {
          // Perform our own user attribute validation and return our standard Fastify payload
          const result = User.UpdateSchema.safeParse(ctx.body);
          if (result.success) {
            // Get the user before modification
            const session = await getSessionFromCtx(ctx);
            const user = new User(session.user);
            // Create full name attribute if not specified
            const { firstName, lastName } = ctx.body;
            let { name } = ctx.body;
            if (!name && (firstName || lastName)) {
              name = `${firstName ?? ''} ${lastName ?? ''}`.trim();
            }
            return { context: { body: { ...ctx.body, name }, user } };
          }
          const error = Fastify.errorCodes.FST_ERR_VALIDATION();
          error.validation = result.error.issues.map((issue) => ({ params: { issue } }));
          throw error;
        } else if (ctx.path === '/admin/update-user') {
          const result = User.UpdateSchema.safeParse(ctx.body.data);
          if (result.success) {
            // Get the user before modification
            const user = new User(await prisma.user.findUnique({ where: { id: ctx.body.userId } }));
            // Create full name attribute if not specified
            const { firstName, lastName } = ctx.body.data;
            let { name } = ctx.body.data;
            if (!name && (firstName || lastName)) {
              name = `${firstName ?? ''} ${lastName ?? ''}`.trim();
            }
            return { context: { body: { ...ctx.body, data: { ...ctx.body.data, name } }, user } };
          }
          const error = Fastify.errorCodes.FST_ERR_VALIDATION();
          error.validation = result.error.issues.map((issue) => ({ params: { issue } }));
          throw error;
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/sign-up/email' || ctx.path === '/sign-in/email') {
          if (ctx.context.returned?.user) {
            return ctx.json({
              ...ctx.context.returned,
              user: User.ResponseSchema.parse(new User(ctx.context.returned.user))
            });
          }
        } else if (ctx.path === '/update-user') {
          if (ctx.context.returned?.status) {
            // If the image has changed, make sure the asset is handled
            if ('image' in ctx.body) {
              await ctx.user.setAsset('image', ctx.body.image)?.();
            }
          }
        } else if (ctx.path === '/admin/get-user') {
          if (ctx.context.returned && !isAPIError(ctx.context.returned)) {
            return ctx.json(User.ResponseSchema.parse(new User(ctx.context.returned)));
          }
        } else if (ctx.path === '/admin/update-user') {
          if (ctx.context.returned && !isAPIError(ctx.context.returned)) {
            if ('image' in ctx.body.data) {
              await ctx.user.setAsset('image', ctx.body.data.image)?.();
            }
            return ctx.json(User.ResponseSchema.parse(new User(ctx.context.returned)));
          }
        }
      })
    },
    // Origin configuration for security
    trustedOrigins: [
      process.env.BASE_URL,
      process.env.BETTER_AUTH_URL
    ],
    // Base email/password credential support
    emailAndPassword: {
      enabled: true,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user: data, token }) => {
        const user = new User(data);
        user.sendPasswordResetEmail(token);
      }
    },
    emailVerification: {
      // Required to send the verification email
      sendVerificationEmail: async ({ user: data, token }) => {
        const user = new User(data);
        user.sendVerificationEmail(token);
      }
    },
    // Additional plug-ins config
    plugins: [
      admin(),
      openAPI(),
      organization({
        schema: {
          organization: {
            modelName: 'Organization'
          },
          member: {
            modelName: 'Member'
          },
          invitation: {
            modelName: 'Invitation'
          },
          session: {
            modelName: 'Session'
          },
        },
        cancelPendingInvitationsOnReInvite: true,
        requireEmailVerificationOnInvitation: false,
        async allowUserToCreateOrganization (data) {
          const user = new User(data);
          return user.isAdmin;
        },
        async sendInvitationEmail (data) {
          mailer.send({
            to: data.email,
            template: 'OrganizationInvitation',
            props: {
              organizationName: data.organization.name,
              url: `${process.env.BASE_URL}/invitations/${data.id}`,
            }
          });
        }
      })
    ]
  };

  return betterAuth({
    ...options,
    plugins: [
      ...(options.plugins ?? []),
      // Custom session plug in needs reference to options to populate user/session attributes properly
      customSession(async ({ user, session }, ctx) => {
        return { user: User.ResponseSchema.parse(new User(user)), session };
      }, options, {
        shouldMutateListDeviceSessionsEndpoint: true
      })
    ]
  });
}

export const auth = createAuth(prisma);
