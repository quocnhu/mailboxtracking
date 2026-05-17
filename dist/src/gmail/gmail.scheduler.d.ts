import { OnModuleInit } from '@nestjs/common';
import { GmailService } from './gmail.service';
export declare class GmailScheduler implements OnModuleInit {
    private readonly gmailService;
    constructor(gmailService: GmailService);
    onModuleInit(): Promise<void>;
    renewWatch(): Promise<void>;
}
