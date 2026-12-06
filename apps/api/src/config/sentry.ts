import * as Sentry from "@sentry/node";
import { logger } from "./logger";

const dsn = process.env.SENTRY_DSN;

export function initSentry() {
  if (!dsn) {
    logger.info("[Sentry] DSN chưa cấu hình - error tracking bị tắt.");
    return;
  }
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV || "development",
    tracesSampleRate: 0.1,
  });
  logger.info("[Sentry] Initialized");
}

export function captureException(err: unknown) {
  if (dsn) Sentry.captureException(err);
}
