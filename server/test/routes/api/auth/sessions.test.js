import { test } from 'node:test';
import * as assert from 'node:assert';
import { StatusCodes } from 'http-status-codes';

import { authenticate, build } from '#test/helper.js';

test('/api/auth', async (t) => {
  const app = await build(t);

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
      assert.deepStrictEqual(response.statusCode, StatusCodes.FORBIDDEN);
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
        image: null,
        imageUrl: null,
        role: 'admin',
        banned: false,
        banReason: null,
        banExpires: null,
        createdAt: data.user.createdAt,
        updatedAt: data.user.updatedAt,
      });
    });
  });

  await t.test('GET /get-session', async (t) => {
    await t.test('returns no content when unauthenticated', async (t) => {
      const response = await app.inject({
        url: '/api/auth/get-session'
      });
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);

      const data = JSON.parse(response.body);
      assert.deepStrictEqual(data, null);
    });

    await t.test('returns user data when authenticated', async (t) => {
      const adminHeaders = await authenticate(app, 'admin.user@test.com', 'abcd1234');
      const response = await app.inject({
        url: '/api/auth/get-session'
      }).headers(adminHeaders);
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);

      const data = JSON.parse(response.body);
      const { user: { updatedAt } } = data;
      assert.deepStrictEqual(data.user, {
        id: '555740af-17e9-48a3-93b8-d5236dfd2c29',
        firstName: 'Admin',
        lastName: 'User',
        name: 'Admin User',
        email: 'admin.user@test.com',
        emailVerified: true,
        image: null,
        imageUrl: null,
        role: 'admin',
        banned: false,
        banReason: null,
        banExpires: null,
        createdAt: '2024-12-27T15:53:41.000Z',
        updatedAt,
      });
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
