import net from "net";
import { Job, JobsOptions, Queue, QueueEvents, Worker } from "bullmq";
import { env } from "./env";
import { logger } from "./logger";

function parseBullConnection(redisUrl: string) {
  try {
    const parsed = new URL(redisUrl);
    return {
      host: parsed.hostname || "127.0.0.1",
      port: Number(parsed.port || 6379),
      ...(parsed.username ? { username: decodeURIComponent(parsed.username) } : {}),
      ...(parsed.password ? { password: decodeURIComponent(parsed.password) } : {}),
      ...(parsed.pathname && parsed.pathname.length > 1
        ? { db: Number(parsed.pathname.slice(1)) || 0 }
        : {}),
      maxRetriesPerRequest: null,
    };
  } catch {
    return { host: "127.0.0.1", port: 6379, maxRetriesPerRequest: null };
  }
}

const connection = parseBullConnection(env.redisUrl);

export const defaultJobOptions: JobsOptions = {
  attempts: 5,
  backoff: { type: "exponential", delay: 1000 },
  removeOnComplete: true,
  removeOnFail: 1000,
};

function checkRedisReachable(timeoutMs = 300): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const parsed = new URL(env.redisUrl);
      const port = Number(parsed.port || 6379);
      const host = parsed.hostname || "127.0.0.1";
      const socket = net.connect({ host, port });
      socket.setTimeout(timeoutMs);
      socket.unref();

      const done = (ok: boolean) => {
        socket.removeAllListeners();
        socket.destroy();
        resolve(ok);
      };

      socket.on("connect", () => done(true));
      socket.on("timeout", () => done(false));
      socket.on("error", () => done(false));
    } catch {
      resolve(false);
    }
  });
}

const redisReachablePromise: Promise<boolean> = env.isProd
  ? Promise.resolve(true)
  : checkRedisReachable();

function createStrictQueue<T = unknown>(name: string) {
  return new Queue<T>(name, {
    connection,
    defaultJobOptions,
  });
}

function createResilientQueue<T = unknown>(name: string) {
  let realQueue: Queue<T> | null = null;

  return {
    name,
    async add(jobName: string, data: T, opts?: JobsOptions) {
      const available = await redisReachablePromise;
      if (!available) {
        logger.debug(`[BullMQ:${name}] Redis unavailable in ${env.nodeEnv}, skipping job ${jobName}`);
        return { id: opts?.jobId ?? `${name}-noop`, name: jobName, data } as unknown as Job<T>;
      }
      if (!realQueue) {
        realQueue = createStrictQueue<T>(name);
      }
      return realQueue.add(jobName as any, data as any, opts);
    },
    async close() {
      if (realQueue) {
        await realQueue.close();
      }
    },
  } as unknown as Queue<T>;
}

function createQueue<T = unknown>(name: string) {
  return env.isProd ? createStrictQueue<T>(name) : createResilientQueue<T>(name);
}

function createQueueEvents(name: string) {
  const events = new QueueEvents(name, { connection });

  events.on("failed", ({ jobId, failedReason }) => {
    logger.error(`[BullMQ:${name}] Job ${jobId} failed:`, failedReason);
  });

  events.on("stalled", ({ jobId }) => {
    logger.warn(`[BullMQ:${name}] Job ${jobId} stalled`);
  });

  return events;
}

export const emailQueue = createQueue("email");
export const notificationQueue = createQueue("notification");
export const shippingQueue = createQueue("shipping");
export const invoiceQueue = createQueue("invoice");
export const cacheQueue = createQueue("cache");
export const searchQueue = createQueue("search");
export const domainEventQueue = createQueue("domain-events");

export const queueEvents: QueueEvents[] = env.isProd
  ? [
      createQueueEvents("email"),
      createQueueEvents("notification"),
      createQueueEvents("shipping"),
      createQueueEvents("invoice"),
      createQueueEvents("cache"),
      createQueueEvents("search"),
      createQueueEvents("domain-events"),
    ]
  : [];

export const appQueues = [
  emailQueue,
  notificationQueue,
  shippingQueue,
  invoiceQueue,
  cacheQueue,
  searchQueue,
  domainEventQueue,
];

export async function closeQueues() {
  await Promise.allSettled([
    ...queueEvents.map((events) => events.close()),
    ...appQueues.map((queue) => queue.close()),
  ]);
}

export { connection as bullConnection, Worker, Job };
export type { Queue };
