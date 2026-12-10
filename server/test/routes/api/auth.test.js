import { test } from 'node:test';
import * as assert from 'node:assert';
import { find } from 'es-toolkit/compat';
import { StatusCodes } from 'http-status-codes';

import { authenticate, build, nodemailerMock, sleep } from '#test/helper.js';

test('/api/auth', async (t) => {
  const app = await build(t);
  const { auth, prisma } = app;

  await t.test('POST /sign-up/email', async (t) => {
    await t.test('registers a new User', async () => {
      const response = await app.inject().post('/api/auth/sign-up/email').payload({
        firstName: 'Normal',
        lastName: 'Person',
        email: 'normal.person@test.com',
        password: 'Abcd1234!'
      });
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);

      const data = JSON.parse(response.body);
      const { id, createdAt, updatedAt } = data.user;
      assert.ok(id);
      assert.deepStrictEqual(data.user, {
        id,
        firstName: 'Normal',
        lastName: 'Person',
        name: 'Normal Person',
        email: 'normal.person@test.com',
        emailVerified: false,
        isAdmin: false,
        image: null,
        createdAt,
        updatedAt,
        deactivatedAt: null,
      });
    });

    await t.test('validates required fields', async () => {
      const response = await app.inject().post('/api/auth/sign-up/email').payload({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
      });
      assert.deepStrictEqual(response.statusCode, StatusCodes.UNPROCESSABLE_ENTITY);

      const error = JSON.parse(response.body);
      assert.deepStrictEqual(error.statusCode, StatusCodes.UNPROCESSABLE_ENTITY);
      assert.deepStrictEqual(error.errors.length, 4);
      assert.ok(
        find(error.errors, {
          path: 'firstName',
          message: 'First name must be between 2 and 30 characters long',
        })
      );
      assert.ok(
        find(error.errors, {
          path: 'lastName',
          message: 'Last name must be between 2 and 30 characters long',
        })
      );
      assert.ok(
        find(error.errors, {
          path: 'email',
          message: 'Please enter a valid email address.',
        })
      );
      assert.ok(
        find(error.errors, {
          path: 'password',
          message: 'Password must be at least 8 characters long',
        })
      );
    });

    await t.test('validates email is not already registered', async () => {
      const response = await app.inject().post('/api/auth/sign-up/email').payload({
        firstName: 'Normal',
        lastName: 'Person',
        email: 'regular.user@test.com',
        password: 'Abcd1234!',
      });
      assert.deepStrictEqual(response.statusCode, StatusCodes.UNPROCESSABLE_ENTITY);

      const error = JSON.parse(response.body);
      assert.deepStrictEqual(error.statusCode, StatusCodes.UNPROCESSABLE_ENTITY);
      assert.deepStrictEqual(error.errors.length, 1);
      assert.ok(
        find(error.errors, {
          path: 'email',
          message: 'Email already registered',
        })
      );
    });
  });

  await t.test('POST /sign-in/email', async (t) => {
    await t.test('returns unauthorized for email that is not registered', async (t) => {
      const response = await app.inject().post('/api/auth/sign-in/email').payload({
        email: 'not.found@test.com',
        password: 'test',
      });
      assert.deepStrictEqual(response.statusCode, StatusCodes.UNAUTHORIZED);
    });

    await t.test('returns unauthorized for invalid password', async (t) => {
      const response = await app.inject().post('/api/auth/sign-in/email').payload({
        email: 'admin.user@test.com',
        password: 'invalid',
      });
      assert.deepStrictEqual(response.statusCode, StatusCodes.UNAUTHORIZED);
    });

    await t.test('returns unauthorized for a deactivated user', async (t) => {
      const response = await app.inject().post('/api/auth/sign-in/email').payload({
        email: 'deactivated.user@test.com',
        password: 'abcd1234',
      });
      assert.deepStrictEqual(response.statusCode, StatusCodes.UNAUTHORIZED);
    });

    await t.test('returns ok and a secure session cookie for valid credentials and valid user', async (t) => {
      const response = await app.inject().post('/api/auth/sign-in/email').payload({
        email: 'admin.user@test.com',
        password: 'abcd1234',
      });
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);
      const cookie = response.headers['set-cookie']
        ?.split(';')
        .map((t) => t.trim());
      assert.ok(cookie[0].startsWith('better-auth.session_token='));
      assert.ok(cookie.includes('HttpOnly'));
      // Will be Secure only in production
      // assert.ok(cookie.includes('Secure'));
      assert.ok(cookie.includes('SameSite=Lax'));

      const data = JSON.parse(response.body);
      assert.deepStrictEqual(data.user, {
        id: '555740af-17e9-48a3-93b8-d5236dfd2c29',
        firstName: 'Admin',
        lastName: 'User',
        name: 'Admin User',
        email: 'admin.user@test.com',
        emailVerified: true,
        isAdmin: true,
        image: null,
        createdAt: data.user.createdAt,
        updatedAt: data.user.updatedAt,
        deactivatedAt: null,
      });
    });
  });

  await t.test('POST /request-password-reset', async (t) => {
    await t.test('requests a password reset email', async () => {
      const response = await app.inject().post('/api/auth/request-password-reset').payload({
        email: 'regular.user@test.com',
      });
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);

      const sentMail = nodemailerMock.mock.getSentMail();
      while (sentMail.length === 0) {
        await sleep(100);
      }
      assert.deepStrictEqual(sentMail.length, 1);
      const [mail] = sentMail;
      assert.deepStrictEqual(
        mail.to,
        'Regular User <regular.user@test.com>'
      );
      assert.deepStrictEqual(
        mail.subject,
        `Your ${process.env.VITE_SITE_TITLE} reset password request`
      );

      const user = await prisma.user.findUnique({ where: { email: 'regular.user@test.com' } });
      const verification = await prisma.verification.findFirst({ where: { value: user.id } });
      assert.ok(verification?.identifier.startsWith('reset-password:'));
      const token = verification.identifier.substring(15);
      assert.ok(mail.text.includes(token));
      assert.ok(mail.html.includes(token));
    });
  });

  await t.test('POST /reset-password', async (t) => {
    await t.test('validates password strength', async (t) => {
      let response = await app.inject().post('/api/auth/request-password-reset').payload({
        email: 'regular.user@test.com',
      });
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);

      const user = await prisma.user.findUnique({ where: { email: 'regular.user@test.com' } });
      const verification = await prisma.verification.findFirst({ where: { value: user.id } });
      const token = verification.identifier.substring(15);

      response = await app.inject().post('/api/auth/reset-password').payload({
        newPassword: 'abc123',
        token
      });
      assert.deepStrictEqual(response.statusCode, StatusCodes.UNPROCESSABLE_ENTITY);
      const error = JSON.parse(response.body);
      assert.deepStrictEqual(error.statusCode, StatusCodes.UNPROCESSABLE_ENTITY);
      assert.deepStrictEqual(error.errors.length, 1);
      assert.ok(
        find(error.errors, {
          path: 'password',
          message: 'Password must be at least 8 characters long',
        })
      );
    });

    await t.test('sets a new password', async (t) => {
      let response = await app.inject().post('/api/auth/request-password-reset').payload({
        email: 'regular.user@test.com',
      });
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);

      const user = await prisma.user.findUnique({ where: { email: 'regular.user@test.com' } });
      const verification = await prisma.verification.findFirst({ where: { value: user.id } });
      const token = verification.identifier.substring(15);

      response = await app.inject().post('/api/auth/reset-password').payload({
        newPassword: 'Abcd1234!',
        token
      });
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);

      const account = await prisma.account.findFirst({
        where: {
          userId: user.id,
          providerId: 'credential'
        }
      });
      assert.ok(account);
      assert.ok(await (await auth.$context).password.verify({
        hash: account.password,
        password: 'Abcd1234!'
      }));
    });
  });

  await t.test('POST /sign-out', async (t) => {
    await t.test('returns ok and clears the session cookie', async (t) => {
      const headers = await authenticate(app, 'regular.user@test.com', 'abcd1234');
      const response = await app.inject().post('/api/auth/sign-out').headers(headers);
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);
      assert.ok(response.headers['set-cookie'].find((cookie) => cookie.includes('better-auth.session_token=;')));
    });
  });
});
