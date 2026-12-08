import { PrismaClient } from "@prisma/client";

function createPrismaClient() {
  const base = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn"] : ["error"],
  });

  // Automatically retry once on transient idle-connection drops (e.g. Neon scale-to-zero / PgBouncer recycle)
  return base.$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          try {
            return await query(args);
          } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            if (
              msg.includes("Closed") ||
              msg.includes("P1017") ||
              msg.includes("P1001") ||
              msg.includes("P2024")
            ) {
              return await query(args);
            }
            throw error;
          }
        },
      },
    },
  });
}

type ExtendedPrismaClient = ReturnType<typeof createPrismaClient>;

const globalForPrisma = globalThis as unknown as {
  prisma?: ExtendedPrismaClient;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
