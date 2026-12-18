import * as z from 'zod';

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
  name: z
    .string()
    .optional(),
  image: z.string().optional().nullable(),
});

const UserMinPasswordLength = 8;
const UserMaxPasswordLength = 128;

const UserPasswordSchema = z
  .string()
  .min(UserMinPasswordLength, `Password must be at least ${UserMinPasswordLength} characters long`)
  .max(UserMaxPasswordLength, `Password must be less than ${UserMaxPasswordLength} characters long`);

const UserSignUpSchema = UserAttributesSchema.extend({
  email: z.email('Please enter a valid email address.'),
  password: UserPasswordSchema
});

const UserUpdateSchema = UserAttributesSchema.partial();

const UserResponseSchema = UserAttributesSchema.extend({
  id: z.uuid(),
  email: z.email('Please enter a valid email address.'),
  emailVerified: z.boolean(),
  imageUrl: z.string().nullable(),
  role: z.string().nullable(),
  banned: z.boolean().nullable(),
  banReason: z.string().nullable(),
  banExpires: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date()
});

export class User extends Base {
  static AttributesSchema = UserAttributesSchema;
  static MinPasswordLength = UserMinPasswordLength;
  static MaxPasswordLength = UserMaxPasswordLength;
  static PasswordSchema = UserPasswordSchema;
  static SignUpSchema = UserSignUpSchema;
  static UpdateSchema = UserUpdateSchema;
  static ResponseSchema = UserResponseSchema;

  constructor (data) {
    super(Prisma.UserScalarFieldEnum, data);
  }

  get imageUrl () {
    return this.getAssetUrl('image');
  }

  get isActive () {
    return !this.banned;
  }

  get isAdmin () {
    return this.role.split(',').includes('admin');
  }

  get fullNameAndEmail () {
    return `${this.firstName} ${this.lastName} <${this.email}>`
      .trim()
      .replace(/ {2,}/g, ' ');
  }

  toJSON () {
    return UserResponseSchema.parse(this);
  }

  async sendPasswordResetEmail (token) {
    const { firstName } = this;
    return mailer.send({
      message: {
        to: this.fullNameAndEmail,
      },
      template: 'password-reset',
      locals: {
        firstName,
        url: `${process.env.BASE_URL}/passwords/reset/${token}`,
      },
    });
  }

  async sendVerificationEmail (token) {
    const { firstName } = this;
    return mailer.send({
      message: {
        to: this.fullNameAndEmail,
      },
      template: 'verify-email',
      locals: {
        firstName,
        url: `${process.env.BASE_URL}/verify-email/${token}`,
      },
    });
  }
}

export default User;
