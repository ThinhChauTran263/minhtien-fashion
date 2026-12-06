import Redis from "ioredis";
import { env } from "./env";
import { logger } from "./logger";

interface MemoryEntry {
  value: string;
  expiresAt?: number;
}

class InMemoryRedisFallback {
  private kv = new Map<string, MemoryEntry>();
  private sets = new Map<string, Set<string>>();

  private isExpired(entry: MemoryEntry | undefined): boolean {
    return entry?.expiresAt !== undefined && Date.now() >= entry.expiresAt;
  }

  private getValid(key: string): string | null {
    const entry = this.kv.get(key);
    if (!entry) return null;
    if (this.isExpired(entry)) {
      this.kv.delete(key);
      return null;
    }
    return entry.value;
  }

  async ping(): Promise<"PONG"> {
    return "PONG";
  }

  async get(key: string): Promise<string | null> {
    return this.getValid(key);
  }

  async set(key: string, value: string | number, ...args: Array<string | number>): Promise<"OK" | null> {
    let ttlMs: number | undefined;
    let onlyIfAbsent = false;

    for (let i = 0; i < args.length; i += 1) {
      const arg = String(args[i]).toUpperCase();
      if (arg === "EX" && i + 1 < args.length) {
        ttlMs = Number(args[i + 1]) * 1000;
        i += 1;
      } else if (arg === "PX" && i + 1 < args.length) {
        ttlMs = Number(args[i + 1]);
        i += 1;
      } else if (arg === "NX") {
        onlyIfAbsent = true;
      }
    }

    if (onlyIfAbsent && this.getValid(key) !== null) {
      return null;
    }

    this.kv.set(key, {
      value: String(value),
      expiresAt: ttlMs !== undefined ? Date.now() + ttlMs : undefined,
    });
    return "OK";
  }

  async setex(key: string, seconds: number, value: string | number): Promise<"OK"> {
    await this.set(key, value, "EX", seconds);
    return "OK";
  }

  async del(...keys: string[]): Promise<number> {
    let removed = 0;
    for (const key of keys) {
      if (this.kv.delete(key)) removed += 1;
      if (this.sets.delete(key)) removed += 1;
    }
    return removed;
  }

  async incr(key: string): Promise<number> {
    const current = Number(this.getValid(key) ?? "0");
    const next = (Number.isFinite(current) ? current : 0) + 1;
    const prev = this.kv.get(key);
    this.kv.set(key, { value: String(next), expiresAt: prev?.expiresAt });
    return next;
  }

  async expire(key: string, seconds: number): Promise<number> {
    const expiresAt = Date.now() + seconds * 1000;
    const entry = this.kv.get(key);
    if (entry && !this.isExpired(entry)) {
      entry.expiresAt = expiresAt;
      return 1;
    }
    return this.sets.has(key) ? 1 : 0;
  }

  async sadd(key: string, ...members: string[]): Promise<number> {
    let set = this.sets.get(key);
    if (!set) {
      set = new Set<string>();
      this.sets.set(key, set);
    }
    let added = 0;
    for (const member of members) {
      if (!set.has(member)) {
        set.add(member);
        added += 1;
      }
    }
    return added;
  }

  async srem(key: string, ...members: string[]): Promise<number> {
    const set = this.sets.get(key);
    if (!set) return 0;
    let removed = 0;
    for (const member of members) {
      if (set.delete(member)) removed += 1;
    }
    return removed;
  }

  async smembers(key: string): Promise<string[]> {
    return Array.from(this.sets.get(key) ?? []);
  }

  async scan(_cursor: string, ...args: Array<string | number>): Promise<[string, string[]]> {
    let pattern = "*";
    for (let i = 0; i < args.length; i += 1) {
      if (String(args[i]).toUpperCase() === "MATCH" && i + 1 < args.length) {
        pattern = String(args[i + 1]);
        i += 1;
      }
    }
    const regex = new RegExp(
      "^" + pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$"
    );
    const matched: string[] = [];
    for (const key of this.kv.keys()) {
      if (this.getValid(key) !== null && regex.test(key)) {
        matched.push(key);
      }
    }
    return ["0", matched];
  }

  pipeline() {
    const ops: Array<() => Promise<unknown>> = [];
    const chain = {
      setex: (key: string, seconds: number, value: string | number) => {
        ops.push(() => this.setex(key, seconds, value));
        return chain;
      },
      sadd: (key: string, ...members: string[]) => {
        ops.push(() => this.sadd(key, ...members));
        return chain;
      },
      srem: (key: string, ...members: string[]) => {
        ops.push(() => this.srem(key, ...members));
        return chain;
      },
      expire: (key: string, seconds: number) => {
        ops.push(() => this.expire(key, seconds));
        return chain;
      },
      del: (...keys: string[]) => {
        ops.push(() => this.del(...keys));
        return chain;
      },
      incr: (key: string) => {
        ops.push(() => this.incr(key));
        return chain;
      },
      exec: async (): Promise<Array<[Error | null, unknown]>> => {
        const results: Array<[Error | null, unknown]> = [];
        for (const op of ops) {
          try {
            results.push([null, await op()]);
          } catch (err) {
            results.push([err as Error, null]);
          }
        }
        return results;
      },
    };
    return chain;
  }

  disconnect(): void {
    // No external socket in memory fallback
  }

  async quit(): Promise<"OK"> {
    return "OK";
  }

  on(): this {
    return this;
  }
}

function createStrictRedis(): Redis {
  const client = new Redis(env.redisUrl, {
    maxRetriesPerRequest: 3,
    lazyConnect: false,
  });

  client.on("error", (err) => {
    logger.error("[Redis] Connection error:", err.message);
  });

  client.on("connect", () => {
    logger.info("[Redis] Connected");
  });

  return client;
}

function createResilientDevRedis(): Redis {
  const fallback = new InMemoryRedisFallback();
  const realClient = new Redis(env.redisUrl, {
    maxRetriesPerRequest: 1,
    connectTimeout: 500,
    enableOfflineQueue: false,
    lazyConnect: true,
    retryStrategy: () => null,
  });

  let useFallback = false;
  let warned = false;

  const activateFallback = (reason?: string) => {
    useFallback = true;
    if (!warned) {
      warned = true;
      logger.warn(
        `[Redis] Unavailable in ${env.nodeEnv} (${reason ?? "connection failed"}); using in-memory fallback`
      );
    }
    try {
      realClient.disconnect();
    } catch {
      // Ignore disconnect errors on failed socket
    }
  };

  realClient.on("error", (err) => {
    activateFallback(err.message);
  });

  realClient.on("connect", () => {
    logger.info("[Redis] Connected");
  });

  const readyPromise: Promise<boolean> = new Promise((resolve) => {
    const timer = setTimeout(() => {
      if (realClient.status !== "ready") {
        activateFallback("connect timeout");
        resolve(false);
      }
    }, 500);
    timer.unref?.();

    realClient.once("ready", () => {
      clearTimeout(timer);
      resolve(true);
    });

    realClient.once("error", (err) => {
      clearTimeout(timer);
      activateFallback(err.message);
      resolve(false);
    });

    realClient.connect().catch((err: Error) => {
      clearTimeout(timer);
      activateFallback(err.message);
      resolve(false);
    });
  });

  const getBackend = async (): Promise<Redis | InMemoryRedisFallback> => {
    if (useFallback) return fallback;
    if (realClient.status === "ready") return realClient;
    const ok = await readyPromise;
    return ok && !useFallback ? realClient : fallback;
  };

  const proxy = {
    ping: async () => (await getBackend()).ping(),
    get: async (key: string) => (await getBackend()).get(key),
    set: async (key: string, value: string | number, ...args: Array<string | number>) =>
      (await (getBackend() as Promise<any>)).set(key, value, ...args),
    setex: async (key: string, seconds: number, value: string | number) =>
      (await getBackend()).setex(key, seconds, value),
    del: async (...keys: string[]) => (await getBackend()).del(...keys),
    incr: async (key: string) => (await getBackend()).incr(key),
    expire: async (key: string, seconds: number) => (await getBackend()).expire(key, seconds),
    sadd: async (key: string, ...members: string[]) => (await getBackend()).sadd(key, ...members),
    srem: async (key: string, ...members: string[]) => (await getBackend()).srem(key, ...members),
    smembers: async (key: string) => (await getBackend()).smembers(key),
    scan: async (cursor: string, ...args: Array<string | number>) =>
      (await (getBackend() as Promise<any>)).scan(cursor, ...args),
    pipeline: () => {
      if (useFallback) return fallback.pipeline();
      if (realClient.status === "ready") return realClient.pipeline();
      const ops: Array<{ method: string; args: unknown[] }> = [];
      const deferred = {
        setex: (...args: unknown[]) => {
          ops.push({ method: "setex", args });
          return deferred;
        },
        sadd: (...args: unknown[]) => {
          ops.push({ method: "sadd", args });
          return deferred;
        },
        srem: (...args: unknown[]) => {
          ops.push({ method: "srem", args });
          return deferred;
        },
        expire: (...args: unknown[]) => {
          ops.push({ method: "expire", args });
          return deferred;
        },
        del: (...args: unknown[]) => {
          ops.push({ method: "del", args });
          return deferred;
        },
        incr: (...args: unknown[]) => {
          ops.push({ method: "incr", args });
          return deferred;
        },
        exec: async () => {
          const backend = (await getBackend()) as any;
          const pipe = backend.pipeline();
          for (const op of ops) {
            pipe[op.method](...op.args);
          }
          return pipe.exec();
        },
      };
      return deferred;
    },
    disconnect: () => {
      try {
        realClient.disconnect();
      } catch {
        // Ignore disconnect error
      }
    },
    quit: async () => {
      if (useFallback || realClient.status !== "ready") {
        try {
          realClient.disconnect();
        } catch {
          // Ignore
        }
        return "OK";
      }
      return realClient.quit();
    },
    on: (event: string, listener: (...args: unknown[]) => void) => {
      realClient.on(event as any, listener as any);
      return proxy;
    },
  };

  return proxy as unknown as Redis;
}

export const redis: Redis = env.isProd ? createStrictRedis() : createResilientDevRedis();
