import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { z } from 'zod';

import Base from './base.js';
import mailer from '#lib/mailer.js';
import { Prisma } from '#prisma/client.js';

const UserAttributesSchema = z.object({
  firstName: z
    .string()
    .min(2, 'First name must be between 2 and 30 characters long')
    .max(30, 'First name must be between 2 and 30 characters long'),
  lastName: z
    .string()
    .min(2, 'Last name must be between 2 and 30 characters long')
    .max(30, 'Last name must be between 2 and 30 characters long'),
  email: z.email('Please enter a valid email address.'),
});

const UserMinPasswordLength = 2;
const UserMaxPasswordLength = 128;

const UserPasswordSchema = z
  .string()
  .min(UserMinPasswordLength, 'Password must be at least 8 characters long')
  .max(UserMaxPasswordLength, 'Password must be less than 128 characters long');

const UserSignUpSchema = UserAttributesSchema.extend({
  password: UserPasswordSchema
});

const UserResponseSchema = UserAttributesSchema.extend({
  id: z.string().uuid(),
  picture: z.string().nullable(),
  pictureUrl: z.string().nullable(),
  isAdmin: z.boolean(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  deactivatedAt: z.coerce.date().nullable(),
});

const UserUpdateSchema = UserAttributesSchema.extend({
  password: UserPasswordSchema.or(z.literal('')),
  picture: z.string().nullable(),
  isAdmin: z.boolean(),
  deactivatedAt: z.coerce.date().nullable(),
}).partial();

export class User extends Base {
  static MinPasswordLength = UserMinPasswordLength;
  static MaxPasswordLength = UserMaxPasswordLength;
  static PasswordSchema = UserPasswordSchema;
  static SignUpSchema = UserSignUpSchema;
  static ResponseSchema = UserResponseSchema;
  static UpdateSchema = UserUpdateSchema;

  constructor (data) {
    super(Prisma.UserScalarFieldEnum, data);
  }

  get pictureUrl () {
    return this.getAssetUrl('picture');
  }

  get isActive () {
    return !this.deactivatedAt;
  }

  get isPasswordResetTokenValid () {
    return new Date() <= new Date(this.passwordResetExpiresAt);
  }

  get fullNameAndEmail () {
    return `${this.firstName} ${this.lastName} <${this.email}>`
      .trim()
      .replace(/ {2,}/g, ' ');
  }

  generatePasswordResetToken () {
    this.passwordResetToken = crypto.randomUUID();
  }

  async sendPasswordResetEmail () {
    const { firstName } = this;
    const url = `${process.env.BASE_URL}/passwords/reset/${this.passwordResetToken}`;
    return mailer.send({
      message: {
        to: this.fullNameAndEmail,
      },
      template: 'password-reset',
      locals: {
        firstName,
        url,
      },
    });
  }

  async setPassword (password) {
    this.hashedPassword = await bcrypt.hash(password, 10);
  }

  async comparePassword (password) {
    return bcrypt.compare(password, this.hashedPassword);
  }
}

export default User;
