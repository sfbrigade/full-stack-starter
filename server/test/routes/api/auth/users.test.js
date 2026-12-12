import { test } from 'node:test';
import * as assert from 'node:assert';
import { StatusCodes } from 'http-status-codes';
import path from 'path';

import { assetExists, authenticate, build, upload } from '#test/helper.js';

test('/api/auth', async (t) => {
  const app = await build(t);
  const { prisma } = app;

  let userHeaders;
  t.beforeEach(async (t) => {
    userHeaders = await authenticate(app, 'regular.user@test.com', 'abcd1234');
  });

  await t.test('POST /update-user', async (t) => {
    await t.test('updates attributes in current user record', async (t) => {
      const response = await app.inject().post('/api/auth/update-user').payload({
        firstName: 'John',
        lastName: 'Doe',
      }).headers(userHeaders);
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);

      const data = await prisma.user.findUnique({ where: { id: 'dab5dff3-360d-4dbb-98dd-1990dfb5c4c5' } });
      assert.deepStrictEqual(data.firstName, 'John');
      assert.deepStrictEqual(data.lastName, 'Doe');
      assert.deepStrictEqual(data.name, 'John Doe');
    });

    await t.test('attaches an uploaded picture', async (t) => {
      const image = '56826175-033e-4a89-8d51-8d7f602e01d9.jpg';
      await upload([['640x480.jpg', image]]);
      let response = await app.inject().post('/api/auth/update-user').payload({
        image
      }).headers(userHeaders);
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);

      response = await app.inject({
        url: '/api/auth/get-session'
      }).headers(userHeaders);
      let data = JSON.parse(response.body);
      assert.deepStrictEqual(data.user.firstName, 'Regular');
      assert.deepStrictEqual(data.user.lastName, 'User');
      assert.deepStrictEqual(data.user.name, 'Regular User');
      assert.deepStrictEqual(data.user.image, image);
      assert.deepStrictEqual(data.user.imageUrl, `/api/assets/users/${data.user.id}/image/${image}`);

      data = await prisma.user.findUnique({ where: { id: 'dab5dff3-360d-4dbb-98dd-1990dfb5c4c5' } });
      assert.deepStrictEqual(data.firstName, 'Regular');
      assert.deepStrictEqual(data.lastName, 'User');
      assert.deepStrictEqual(data.name, 'Regular User');
      assert.deepStrictEqual(data.image, image);

      assert.ok(await assetExists(path.join('users', `${data.id}`, 'image', image)));
    });

    // await t.test('disallows admin attribute changes for user', async (t) => {
    //   const response = await app.inject().patch('/api/users/dab5dff3-360d-4dbb-98dd-1990dfb5c4c5').payload({
    //     isAdmin: true,
    //     deactivatedAt: new Date().toISOString()
    //   }).headers(userHeaders);
    //   assert.deepStrictEqual(response.statusCode, StatusCodes.FORBIDDEN);
    // });

    // await t.test('disallows user to update another user', async (t) => {
    //   const response = await app.inject().patch('/api/users/aa1fdcf6-a63c-454e-9775-2d6fd116fdb1').payload({
    //     firstName: 'John',
    //     lastName: 'Doe',
    //     email: 'john.doe@test.com',
    //     password: 'Newpassword123!'
    //   }).headers(userHeaders);
    //   assert.deepStrictEqual(response.statusCode, StatusCodes.FORBIDDEN);
    // });

    // await t.test('allows admin to make admin changes to user', async (t) => {
    //   const response = await app.inject().patch('/api/users/dab5dff3-360d-4dbb-98dd-1990dfb5c4c5').payload({
    //     isAdmin: true,
    //     deactivatedAt: '2025-01-01T16:53:41.000Z'
    //   }).headers(adminHeaders);
    //   assert.deepStrictEqual(response.statusCode, StatusCodes.OK);
    //   let data = JSON.parse(response.body);
    //   assert.deepStrictEqual(data.isAdmin, true);
    //   assert.deepStrictEqual(data.deactivatedAt, '2025-01-01T16:53:41.000Z');

    //   data = await prisma.user.findUnique({ where: { id: 'dab5dff3-360d-4dbb-98dd-1990dfb5c4c5' } });
    //   assert.deepStrictEqual(data.isAdmin, true);
    //   assert.deepStrictEqual(data.deactivatedAt, new Date('2025-01-01T16:53:41.000Z'));
    // });
  });
});
