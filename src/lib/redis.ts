import { Redis } from "@upstash/redis";

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

// Initialize a dummy client if env vars are missing to prevent hard crashes during build/dev
export const redis = redisUrl && redisToken
  ? new Redis({
      url: redisUrl,
      token: redisToken,
    })
  : ({
      set: async () => console.warn("Redis is not configured (UPSTASH_REDIS_REST_URL missing)"),
      get: async () => { console.warn("Redis is not configured"); return null; },
      del: async () => console.warn("Redis is not configured"),
      incr: async () => { console.warn("Redis is not configured"); return 1; },
      expire: async () => console.warn("Redis is not configured"),
    } as unknown as Redis);
