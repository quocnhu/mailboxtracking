import { GmailStorage } from './gmail.storage';
export declare class GmailService {
    private readonly storage;
    private oauth2Client;
    constructor(storage: GmailStorage);
    generateAuthUrl(): string;
    getTokens(code: string): Promise<import("google-auth-library").Credentials>;
    getOAuthClient(): import("google-auth-library").OAuth2Client;
    startWatch(): Promise<import("googleapis").gmail_v1.Schema$WatchResponse>;
    getHistory(startHistoryId: string): Promise<import("googleapis").gmail_v1.Schema$ListHistoryResponse>;
    getMessage(messageId: string): Promise<import("googleapis").gmail_v1.Schema$Message>;
    parseEmail(message: any): {
        id: any;
        threadId: any;
        subject: any;
        from: any;
        to: any;
        date: any;
        snippet: any;
        body: string;
    };
    processHistory(historyId: string): Promise<void>;
    handleWebhook(body: any): Promise<{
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
