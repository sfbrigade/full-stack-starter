import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "../prisma/client.js";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql"
  })
});

export default auth;
