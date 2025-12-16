import { Module } from '@nestjs/common';
import { UserModule } from './presentation/routes/user/user.module';
import { ItemModule } from './presentation/routes/item/item.module';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './presentation/auth/auth.guard';
import { RolesGuard } from './presentation/auth/roles.guard';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

@Module({
  imports: [
    UserModule,
    ItemModule,
    // ThrottlerModule.forRoot([
    //   {
    //     ttl: 60000, // 1 minuto
    //     limit: 100, // 100 requisições por minuto por IP
    //   },
    // ]),
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    // {
    //   provide: APP_GUARD,
    //   useClass: ThrottlerGuard,
    // },
  ],
})
export class AppModule {}
