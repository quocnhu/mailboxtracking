export declare class GmailStorage {
    saveRefreshToken(token: string): void;
    getRefreshToken(): string;
    saveLastHistoryId(historyId: string): void;
    getLastHistoryId(): string;
    saveWatchExpiration(expiration: string): void;
    getWatchExpiration(): string;
    isProcessedMessage(messageId: string): boolean;
    saveProcessedMessage(messageId: string): void;
}
