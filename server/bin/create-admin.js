#!/usr/bin/env node

import '../config.js';
import { auth } from '#lib/auth.js';

if (process.argv.length !== 6) {
  console.log('Usage: bin/create-admin.js First Last email@address.com password');
  process.exit(1);
}

const body = {
  firstName: process.argv[2],
  lastName: process.argv[3],
  name: `${process.argv[2]} ${process.argv[3]}`,
  email: process.argv[4],
  password: process.argv[5],
  isAdmin: true,
};
await auth.api.signUpEmail({ body });
console.log('Done!');
