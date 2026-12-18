import { test } from 'node:test';
import * as assert from 'node:assert';
import { find } from 'es-toolkit/compat';
import { StatusCodes } from 'http-status-codes';

import { build } from '#test/helper.js';

test('/api/auth', async (t) => {
  const app = await build(t);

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
        image: null,
        imageUrl: null,
        role: 'user',
        banned: false,
        banReason: null,
        banExpires: null,
        createdAt,
        updatedAt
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
});
