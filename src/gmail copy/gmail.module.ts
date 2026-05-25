import { Module } from '@nestjs/common';

import { GmailController } from './gmail.controller';
import { GmailService } from './gmail.service';
import { GmailScheduler } from './gmail.scheduler';
import { GmailStorage } from './gmail.storage';

@Module({
  controllers: [GmailController],
  providers: [
    GmailService,
    GmailScheduler,
    GmailStorage,
  ],
})
export class GmailModule {}