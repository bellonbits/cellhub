import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const redisUrl = this.configService.get<string>('redis.url') || 'redis://localhost:6379';
    this.client = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      retryStrategy: (times) => {
        const delay = Math.min(times * 100, 3000);
        return delay;
      },
      lazyConnect: true,
    });

    this.client.on('connect', () => {
      this.logger.log('Connected to Redis successfully.');
    });

    this.client.on('error', (err) => {
      this.logger.warn(`Redis connection warning: ${err.message}`);
    });

    // Attempt initial connection without blocking app startup
    this.client.connect().catch((err) => {
      this.logger.warn(`Could not connect to Redis on startup (${err.message}). Ephemeral fallback enabled.`);
    });
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit().catch(() => {});
      this.logger.log('Redis client disconnected.');
    }
  }

  getClient(): Redis {
    return this.client;
  }

  // Session caching helpers
  async getSession(tokenHash: string): Promise<string | null> {
    try {
      if (this.client?.status === 'ready') {
        return await this.client.get(`session:${tokenHash}`);
      }
    } catch (e) {
      this.logger.warn(`Redis getSession error: ${e.message}`);
    }
    return null;
  }

  async setSession(tokenHash: string, data: string, ttlSeconds: number): Promise<void> {
    try {
      if (this.client?.status === 'ready') {
        await this.client.set(`session:${tokenHash}`, data, 'EX', ttlSeconds);
      }
    } catch (e) {
      this.logger.warn(`Redis setSession error: ${e.message}`);
    }
  }

  async deleteSession(tokenHash: string): Promise<void> {
    try {
      if (this.client?.status === 'ready') {
        await this.client.del(`session:${tokenHash}`);
      }
    } catch (e) {
      this.logger.warn(`Redis deleteSession error: ${e.message}`);
    }
  }

  async deleteUserSessions(userId: string): Promise<void> {
    try {
      if (this.client?.status === 'ready') {
        const keys = await this.client.keys(`user_sessions:${userId}:*`);
        if (keys.length > 0) {
          await this.client.del(...keys);
        }
      }
    } catch (e) {
      this.logger.warn(`Redis deleteUserSessions error: ${e.message}`);
    }
  }

  // Rate limiting atomic counter
  async incrementRateLimit(key: string, windowSeconds: number): Promise<{ count: number; ttl: number }> {
    try {
      if (this.client?.status === 'ready') {
        const multi = this.client.multi();
        multi.incr(key);
        multi.ttl(key);
        const results = await multi.exec();
        const count = results?.[0]?.[1] as number;
        let ttl = results?.[1]?.[1] as number;

        if (count === 1 || ttl === -1) {
          await this.client.expire(key, windowSeconds);
          ttl = windowSeconds;
        }
        return { count, ttl };
      }
    } catch (e) {
      this.logger.warn(`Rate limit counter error: ${e.message}`);
    }
    return { count: 1, ttl: windowSeconds };
  }
}
