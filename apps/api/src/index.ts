import { app } from "./app";
import { env } from "./config/env";
import { prisma } from "./config/database";
import { initSentry } from "./config/sentry";
import { redis } from "./config/redis";
import { closeQueues } from "./config/queue";
import { closeWorkers } from "./workers";
import { logger } from "./config/logger";
import "./jobs/inventory-check";
import "./jobs/reservation-release";
import "./jobs/abandoned-cart";

initSentry();

async function main() {
  await prisma.$connect();
  logger.info("[DB] Connected to PostgreSQL");

  const server = app.listen(env.port, () => {
    logger.info(`[Server] Minh Tien Fashion API running on port ${env.port}`);
    logger.info(`[Server] Environment: ${env.nodeEnv}`);
  });

  async function shutdown(signal: string) {
    logger.info(`[Server] ${signal} received, shutting down...`);
    server.close(async () => {
      await closeWorkers();
      await closeQueues();
      await prisma.$disconnect();
      redis.disconnect();
      process.exit(0);
    });
  }

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));

  // F40: promise bị reject mà không ai catch trước đây crash process trong im
  // lặng. Log có ngữ cảnh rồi shutdown graceful để không phục vụ nửa vời.
  process.on("unhandledRejection", (reason) => {
    logger.error("[Server] Unhandled rejection, shutting down:", reason);
    void shutdown("UNHANDLED_REJECTION");
  });
}

main().catch((err) => {
  logger.error("[Server] Failed to start:", err);
  process.exit(1);
});
