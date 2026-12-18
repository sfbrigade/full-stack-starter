import { test } from 'node:test';
import * as assert from 'node:assert';
import { StatusCodes } from 'http-status-codes';
import path from 'path';

import { assetExists, authenticate, build, upload } from '#test/helper.js';

test('/api/auth/admin', async (t) => {
  const app = await build(t);
  const { prisma } = app;

  let adminHeaders;
  t.beforeEach(async () => {
    adminHeaders = await authenticate(app, 'admin.user@test.com', 'abcd1234');
  });

  await t.test('GET /list-users', async (t) => {
    await t.test('returns a paginated, ordered list of Users', async (t) => {
      const response = await app.inject({
        url: '/api/auth/admin/list-users?sortBy=email'
      }).headers(adminHeaders);
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);
      const data = JSON.parse(response.payload);
      assert.deepStrictEqual(data.total, 4);
      assert.deepStrictEqual(data.users?.length, 4);
      assert.deepStrictEqual(data.users[0].email, 'admin.user@test.com');
      assert.deepStrictEqual(data.users[1].email, 'another.user@test.com');
      assert.deepStrictEqual(data.users[2].email, 'deactivated.user@test.com');
      assert.deepStrictEqual(data.users[3].email, 'regular.user@test.com');
    });
  });

  await t.test('GET /get-user', async (t) => {
    await t.test('returns a User by its id', async (t) => {
      const response = await app.inject({
        url: '/api/auth/admin/get-user?id=dab5dff3-360d-4dbb-98dd-1990dfb5c4c5'
      }).headers(adminHeaders);
      const data = JSON.parse(response.payload);
      assert.deepStrictEqual(data, {
        id: 'dab5dff3-360d-4dbb-98dd-1990dfb5c4c5',
        firstName: 'Regular',
        lastName: 'User',
        name: 'Regular User',
        email: 'regular.user@test.com',
        emailVerified: false,
        image: null,
        imageUrl: null,
        role: 'user',
        banned: false,
        banReason: null,
        banExpires: null,
        createdAt: data.createdAt,
        updatedAt: data.updatedAt
      });
    });
  });

  await t.test('POST /update-user', async (t) => {
    await t.test('updates attributes in user record', async (t) => {
      const response = await app.inject().post('/api/auth/admin/update-user').payload({
        userId: 'dab5dff3-360d-4dbb-98dd-1990dfb5c4c5',
        data: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@test.com',
        }
      }).headers(adminHeaders);
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);

      let data = JSON.parse(response.body);
      assert.deepStrictEqual(data.firstName, 'John');
      assert.deepStrictEqual(data.lastName, 'Doe');
      assert.deepStrictEqual(data.name, 'John Doe');
      assert.deepStrictEqual(data.email, 'john.doe@test.com');

      data = await prisma.user.findUnique({ where: { id: 'dab5dff3-360d-4dbb-98dd-1990dfb5c4c5' } });
      assert.deepStrictEqual(data.firstName, 'John');
      assert.deepStrictEqual(data.lastName, 'Doe');
      assert.deepStrictEqual(data.name, 'John Doe');
      assert.deepStrictEqual(data.email, 'john.doe@test.com');
    });

    await t.test('attaches an uploaded picture', async (t) => {
      const image = '56826175-033e-4a89-8d51-8d7f602e01d9.jpg';
      await upload([['640x480.jpg', image]]);
      const response = await app.inject().post('/api/auth/admin/update-user').payload({
        userId: 'dab5dff3-360d-4dbb-98dd-1990dfb5c4c5',
        data: {
          image
        }
      }).headers(adminHeaders);
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);

      let data = JSON.parse(response.body);
      assert.deepStrictEqual(data.firstName, 'Regular');
      assert.deepStrictEqual(data.lastName, 'User');
      assert.deepStrictEqual(data.name, 'Regular User');
      assert.deepStrictEqual(data.email, 'regular.user@test.com');
      assert.deepStrictEqual(data.image, image);
      assert.deepStrictEqual(data.imageUrl, `/api/assets/users/${data.id}/image/${image}`);

      data = await prisma.user.findUnique({ where: { id: 'dab5dff3-360d-4dbb-98dd-1990dfb5c4c5' } });
      assert.deepStrictEqual(data.firstName, 'Regular');
      assert.deepStrictEqual(data.lastName, 'User');
      assert.deepStrictEqual(data.name, 'Regular User');
      assert.deepStrictEqual(data.email, 'regular.user@test.com');
      assert.deepStrictEqual(data.image, image);

      assert.ok(await assetExists(path.join('users', `${data.id}`, 'image', image)));
    });
  });
});
