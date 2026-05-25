import {
  Body,
  Controller,
  Get,
  Post,
  Query,
} from '@nestjs/common';

import { GmailService } from './gmail.service';

@Controller('gmail')
export class GmailController {
  constructor(
    private readonly gmailService: GmailService,
  ) {}

  // =========================================
  // LOGIN GOOGLE ONCE
  // =========================================
  @Get('auth')
  auth() {
    return {
      url: this.gmailService.generateAuthUrl(),
    };
  }

  // =========================================
  // GOOGLE CALLBACK
  // =========================================
  @Get('oauth2callback')
  async oauth2callback(
    @Query('code') code: string,
  ) {
    // save refresh token
    await this.gmailService.getTokens(code);

    // immediately start gmail watch
    await this.gmailService.startWatch();

    return {
      success: true,
      message:
        'Google login success. Gmail watcher started.',
    };
  }

  // =========================================
  // ONLY PUBLIC WEBHOOK
  // =========================================
  @Post('webhook')
  async webhook(@Body() body: any) {
    return this.gmailService.handleWebhook(
      body,
    );
  }
}

// gmail-api-push@system.gserviceaccount.com (********)