import { PrismaClient } from "@/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

declare global {
  var __prisma: PrismaClient | undefined;
}

function createPrismaClient() {
  // Same adapter for local dev and production: a "file:" URL (default) uses
  // an embedded local database, a "libsql://..." URL (e.g. Turso) talks to a
  // real hosted database over the network, needed because serverless hosts
  // like AWS Amplify don't have a persistent local filesystem.
  const adapter = new PrismaLibSql({
    url: process.env.DATABASE_URL ?? "file:./dev.db",
    authToken: process.env.DATABASE_AUTH_TOKEN,
  });
  return new PrismaClient({ adapter });
}

export const prisma = globalThis.__prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.__prisma = prisma;
}
