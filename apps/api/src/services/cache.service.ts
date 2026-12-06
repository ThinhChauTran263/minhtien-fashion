import { redis } from "../config/redis";
import { logger } from "../config/logger";

const PREFIX = "mtf:";

export const cacheService = {
  /**
   * Get cached value (parsed JSON) or null.
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await redis.get(PREFIX + key);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch (err) {
      logger.warn("[Cache] get failed:", (err as Error)?.message ?? err);
      return null;
    }
  },

  /**
   * Set cache with TTL in seconds.
   */
  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    try {
      await redis.set(PREFIX + key, JSON.stringify(value), "EX", ttlSeconds);
    } catch (err) {
      logger.warn("[Cache] set failed:", (err as Error)?.message ?? err);
    }
  },

  /**
   * Delete one or more cache keys.
   */
  async del(...keys: string[]): Promise<void> {
    if (keys.length === 0) return;
    try {
      await redis.del(...keys.map((k) => PREFIX + k));
    } catch (err) {
      logger.warn("[Cache] del failed:", (err as Error)?.message ?? err);
    }
  },

  /**
   * Delete all keys matching a pattern (e.g. "product:*").
   */
  async delPattern(pattern: string): Promise<void> {
    try {
      const fullPattern = PREFIX + pattern;
      let cursor = "0";
      do {
        const [nextCursor, keys] = await redis.scan(cursor, "MATCH", fullPattern, "COUNT", 100);
        cursor = nextCursor;
        if (keys.length > 0) {
          await redis.del(...keys);
        }
      } while (cursor !== "0");
    } catch (err) {
      logger.warn("[Cache] delPattern failed:", (err as Error)?.message ?? err);
    }
  },

  // === Domain-specific cache keys ===
  keys: {
    categories: "categories",
    featuredProducts: "featured-products",
    productBySlug: (slug: string) => `product:${slug}`,
  },
};
