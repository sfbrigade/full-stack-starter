import { test } from 'node:test';
import * as assert from 'node:assert';
import { find } from 'es-toolkit/compat';
import { StatusCodes } from 'http-status-codes';

import { build, nodemailerMock, sleep } from '#test/helper.js';

test('/api/auth', async (t) => {
  const app = await build(t);
  const { auth, prisma } = app;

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
});
