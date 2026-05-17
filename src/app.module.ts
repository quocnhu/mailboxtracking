import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule } from '@nestjs/config';
import { GmailModule } from './gmail/gmail.module';
import { AppController } from './app.controller';
import { AppService } from './app.service'; 
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    GmailModule,
  ],
  providers: [AppService],
  controllers: [AppController],
})
export class AppModule {}