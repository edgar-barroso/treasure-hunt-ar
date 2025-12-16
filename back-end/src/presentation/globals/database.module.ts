// src/presentation/globals/database.module.ts
import { Module } from '@nestjs/common';
import { PrismaUserRepository } from '@/infra/repository/Prisma/PrismaUserRepository';
import { PrismaItemRepository } from '@/infra/repository/Prisma/PrismaItemRepository';
import { PrismaTransactionManager } from '@/infra/repository/PrismaTransactionManager';
import { PrismaUserDAO } from '@/infra/dao/Prisma/PrismaUserDAO';
import { PrismaItemDAO } from '@/infra/dao/Prisma/PrismaItemDAO';
import { NodeMailerEmailService } from '@/infra/service/NodeMailEmailService';
import { PrismaClient } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { CacheModule } from './cache.module';

@Module({
  imports: [CacheModule],
  providers: [
    {
      provide: 'PRISMA_CLIENT',
      useValue: prisma,
    },
    {
      provide: 'USER_REPOSITORY',
      useFactory: (prisma: PrismaClient) => {
        return new PrismaUserRepository(prisma);
      },
      inject: ['PRISMA_CLIENT'],
    },
    {
      provide: 'ITEM_REPOSITORY',
      useFactory: (prisma: PrismaClient) => {
        return new PrismaItemRepository(prisma);
      },
      inject: ['PRISMA_CLIENT'],
    },
    {
      provide: 'USER_DAO',
      useFactory: (prisma: PrismaClient) => {
        return new PrismaUserDAO(prisma);
      },
      inject: ['PRISMA_CLIENT'],
    },
    {
      provide: 'ITEM_DAO',
      useFactory: (prisma: PrismaClient) => {
        return new PrismaItemDAO(prisma);
      },
      inject: ['PRISMA_CLIENT'],
    },
    {
      provide: 'EMAIL_SERVICE',
      useClass: NodeMailerEmailService,
    },
    {
      provide: 'TRANSACTION_MANAGER',
      useFactory: (prisma: PrismaClient) => {
        return new PrismaTransactionManager(prisma);
      },
      inject: ['PRISMA_CLIENT'],
    },
  ],
  exports: [
    'USER_REPOSITORY',
    'ITEM_REPOSITORY',
    'USER_DAO',
    'ITEM_DAO',
    'EMAIL_SERVICE',
    'TRANSACTION_MANAGER',
  ],
})
export class DatabaseModule {}
