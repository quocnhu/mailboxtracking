import {
  Injectable,
  OnModuleInit,
} from '@nestjs/common';

import { Cron } from '@nestjs/schedule';

import { GmailService } from './gmail.service';

@Injectable()
export class GmailScheduler
  implements OnModuleInit
{
  constructor(
    private readonly gmailService: GmailService,
  ) {}

  // =========================================
  // SERVER STARTUP
  // =========================================
  async onModuleInit() {
    try {
      console.log(
        'INITIALIZING GMAIL WATCH...',
      );

      // auto renew watch on startup
      await this.gmailService.startWatch();

      console.log(
        'GMAIL WATCH READY',
      );
    } catch (error) {
      console.error(
        'INIT WATCH ERROR:',
        error,
      );
    }
  }

  // =========================================
  // AUTO RENEW WATCH EVERY 12 HOURS
  // =========================================
  @Cron('0 */12 * * *')
  async renewWatch() {
    try {
      console.log(
        'RENEWING GMAIL WATCH...',
      );

      await this.gmailService.startWatch();

      console.log(
        'GMAIL WATCH RENEWED',
      );
    } catch (error) {
      console.error(
        'RENEW WATCH ERROR:',
        error,
      );
    }
  }
}