import { env } from '@/env';
import { DatabaseModule } from '@/presentation/globals/database.module';
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { UserController } from './user.controller';
import { EmailServiceModule } from '@/presentation/globals/email-service.module';
import { StorageService } from '@/infra/service/StorageService';

@Module({
  imports: [
    DatabaseModule,
    EmailServiceModule,
    JwtModule.register({
      secret: env.JWT_SECRET_KEY,
      global: true,
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [UserController],
  providers: [StorageService],
})
export class UserModule {}
