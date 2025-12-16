import { Module } from '@nestjs/common';
import { DatabaseModule } from '@/presentation/globals/database.module';
import { ItemController } from './item.controller';
import { JwtModule } from '@nestjs/jwt';
import { env } from '@/env';

@Module({
  imports: [
    DatabaseModule,
    JwtModule.register({
      secret: env.JWT_SECRET_KEY,
      global: true,
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [ItemController],
  providers: [],
})
export class ItemModule {}
