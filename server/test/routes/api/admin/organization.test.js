import { test } from 'node:test';
import * as assert from 'node:assert';
import { StatusCodes } from 'http-status-codes';
import path from 'path';

import { assetExists, authenticate, build, upload } from '#test/helper.js';

test('/api/admin/organization', async (t) => {
  const app = await build(t);
  const { prisma } = app;

  let adminHeaders;
  t.beforeEach(async () => {
    adminHeaders = await authenticate(app, 'admin.user@test.com', 'abcd1234');
  });

  await t.test('POST /', async (t) => {
    await t.test('creates a new Organization', async (t) => {
      const logo = '56826175-033e-4a89-8d51-8d7f602e01d9.jpg';
      await upload([['640x480.jpg', logo]]);

      const response = await app.inject().post('/api/admin/organization/create').payload({
        name: 'New Org',
        slug: 'new-org',
        logo,
        metadata: {
          foo: 'bar'
        }
      }).headers(adminHeaders);
      assert.deepStrictEqual(response.statusCode, StatusCodes.OK);

      const data = JSON.parse(response.payload);
      assert.ok(data.id);
      assert.deepStrictEqual(data.name, 'New Org');
      assert.deepStrictEqual(data.slug, 'new-org');
      assert.deepStrictEqual(data.logo, '56826175-033e-4a89-8d51-8d7f602e01d9.jpg');
      assert.deepStrictEqual(data.logoUrl, `/api/assets/organizations/${data.id}/logo/${logo}`);
      assert.deepStrictEqual(data.metadata, { foo: 'bar' });

      assert.ok(await assetExists(path.join('organizations', `${data.id}`, 'logo', logo)));

      const org = await prisma.organization.findUnique({ where: { id: data.id } });
      assert.deepStrictEqual(org.name, 'New Org');
      assert.deepStrictEqual(org.slug, 'new-org');
      assert.deepStrictEqual(org.logo, '56826175-033e-4a89-8d51-8d7f602e01d9.jpg');
      assert.deepStrictEqual(org.metadata, JSON.stringify({ foo: 'bar' }));

      const user = await prisma.member.findUnique({
        where: {
          userId_organizationId: {
            userId: '555740af-17e9-48a3-93b8-d5236dfd2c29',
            organizationId: org.id
          }
        }
      });
      assert.deepStrictEqual(user, null);
    });
  });
});
