import { PrismaClient } from "@prisma/client";

// One shared database client for the whole server.
// Longer transaction limits than the 5-second default, so a slow link to Neon
// (cold start, or a slow home network in local testing) doesn't abort an order update.
export const prisma = new PrismaClient({ transactionOptions: { maxWait: 10_000, timeout: 20_000 } });
