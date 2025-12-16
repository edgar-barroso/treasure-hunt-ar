import { env } from '@/env';
import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { redisStore } from 'cache-manager-redis-yet';

@Module({
  imports: [
    NestCacheModule.registerAsync({
      isGlobal: true,
      useFactory: async () => {
        const store = await redisStore({
          socket: {
            host: env.REDIS_HOST,
            port: env.REDIS_PORT,
            connectTimeout: 10000,
            reconnectStrategy: (retries) => Math.min(retries * 50, 500),
          },
        });

        return {
          store: () => store,
        };
      },
    }),
  ],
})
export class CacheModule {}
