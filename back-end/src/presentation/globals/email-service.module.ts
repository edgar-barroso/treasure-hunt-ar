import { Module } from '@nestjs/common';
import { NodeMailerEmailService } from '@/infra/service/NodeMailEmailService';

@Module({
  providers: [
    {
      provide: 'EMAIL_SERVICE',
      useClass: NodeMailerEmailService,
    },
  ],
  exports: ['EMAIL_SERVICE'],
})
export class EmailServiceModule {}