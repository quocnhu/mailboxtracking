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
    decodeBase64(data: string): string;
    findPart(parts: any[], mimeType: string): any;
    extract(text: string, regex: RegExp): string | undefined;
    parseEmail(message: any): {
        id: any;
        threadId: any;
        subject: any;
        from: any;
        to: any;
        date: any;
        snippet: any;
        booking: {
            bookingRef: string | null;
            productBookingRef: string | null;
            externalBookingRef: string | null;
            product: string | null;
            supplier: string | null;
            soldBy: string | null;
            bookingChannel: string | null;
            customer: {
                name: string | null;
                email: string | null;
                phone: string | null;
            };
            tour: {
                date: string | null;
                rate: string | null;
                pax: string | null;
                pickup: string | null;
                guidedLanguages: string | null;
            };
            extras: string | null;
            created: string | null;
            notes: string | null;
            price: string | null;
        };
        websiteBooking: {
            tourName: string | null;
            packageName: null;
            tripDate: null;
            travellers: null;
            pricing: {
                adult: null;
                child: null;
                infant: null;
                totalPrice: null;
            };
            customer: {
                name: null;
                email: null;
                address: null;
                city: null;
                country: null;
            };
        };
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
