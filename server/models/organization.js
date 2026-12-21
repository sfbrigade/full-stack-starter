import * as z from 'zod';

import Base from './base.js';
import { Prisma } from '#prisma/client.js';

const OrganizationAttributesSchema = z.object({
  name: z.string(),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Only lowercase letters, numbers, and hyphens allowed'),
  logo: z.string().optional().nullable(),
  metadata: z.record(z.string(), z.unknown).optional().nullable(),
});

const OrganizationUpdateSchema = OrganizationAttributesSchema.partial();

const OrganizationResponseSchema = OrganizationAttributesSchema.extend({
  id: z.uuid(),
  logoUrl: z.string().nullable(),
  createdAt: z.coerce.date(),
});

export class Organization extends Base {
  static AttributesSchema = OrganizationAttributesSchema;
  static UpdateSchema = OrganizationUpdateSchema;
  static ResponseSchema = OrganizationResponseSchema;

  constructor (data) {
    super(Prisma.OrganizationScalarFieldEnum, data);
  }

  get logoUrl () {
    return this.getAssetUrl('logo');
  }

  toJSON () {
    return OrganizationResponseSchema.parse(this);
  }
}

export default Organization;
