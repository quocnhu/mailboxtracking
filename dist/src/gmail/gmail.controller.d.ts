import { GmailService } from './gmail.service';
export declare class GmailController {
    private readonly gmailService;
    constructor(gmailService: GmailService);
    auth(): {
        url: string;
    };
    oauth2callback(code: string): Promise<{
        success: boolean;
        message: string;
    }>;
    webhook(body: any): Promise<{
        success: boolean;
        message: string;
        error?: undefined;
    } | {
        success: boolean;
        message?: undefined;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        message?: undefined;
    }>;
}
