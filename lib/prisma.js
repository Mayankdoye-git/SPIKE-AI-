
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

export const db = globalForPrisma.prisma || new PrismaClient({
  log: ['error', 'warn'],
});

if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = db;
}

/**
 * Executes a database operation with automatic retry logic for connection timeouts/cold-starts.
 * @param {Function} fn - The async database operation to execute.
 * @param {number} retries - Number of retry attempts (default 5).
 * @param {number} delay - Delay between attempts in milliseconds (default 2000).
 */
export async function withDbRetry(fn, retries = 5, delay = 2000) {
  let attempt = 0;
  while (attempt < retries) {
    try {
      return await fn();
    } catch (err) {
      attempt++;
      if (attempt >= retries) {
        throw err;
      }
      
      const errMsg = err.message || "";
      const isConnError = 
        errMsg.includes("Can't reach database server") ||
        errMsg.includes("database server") ||
        errMsg.includes("connection") ||
        errMsg.includes("timeout") ||
        errMsg.includes("undici") ||
        errMsg.includes("Socket");
      
      console.warn(
        `[Prisma Retry] Attempt ${attempt}/${retries} failed. connectionError=${isConnError}. Error: ${errMsg}`
      );
      
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}