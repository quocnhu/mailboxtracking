"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GmailService = void 0;
const common_1 = require("@nestjs/common");
const googleapis_1 = require("googleapis");
const google_auth_library_1 = require("google-auth-library");
const gmail_storage_1 = require("./gmail.storage");
let GmailService = class GmailService {
    storage;
    oauth2Client;
    constructor(storage) {
        this.storage = storage;
        const googleAuth = new google_auth_library_1.GoogleAuth({
            keyFile: process.env
                .GOOGLE_APPLICATION_CREDENTIALS,
            scopes: [
                'https://www.googleapis.com/auth/cloud-platform',
            ],
        });
        console.log('GOOGLE APPLICATION CREDENTIALS:', process.env
            .GOOGLE_APPLICATION_CREDENTIALS);
        this.oauth2Client = new googleapis_1.google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, process.env.GOOGLE_REDIRECT_URI);
    }
    generateAuthUrl() {
        return this.oauth2Client.generateAuthUrl({
            access_type: 'offline',
            prompt: 'consent',
            scope: [
                'https://www.googleapis.com/auth/gmail.readonly',
                'https://www.googleapis.com/auth/gmail.modify',
            ],
        });
    }
    async getTokens(code) {
        const { tokens } = await this.oauth2Client.getToken(code);
        if (tokens.refresh_token) {
            this.storage.saveRefreshToken(tokens.refresh_token);
            console.log('REFRESH TOKEN SAVED');
        }
        return tokens;
    }
    getOAuthClient() {
        const refreshToken = this.storage.getRefreshToken();
        this.oauth2Client.setCredentials({
            refresh_token: refreshToken,
        });
        return this.oauth2Client;
    }
    async startWatch() {
        const auth = this.getOAuthClient();
        const gmail = googleapis_1.google.gmail({
            version: 'v1',
            auth,
        });
        const response = await gmail.users.watch({
            userId: 'me',
            requestBody: {
                topicName: process.env
                    .GOOGLE_PUBSUB_TOPIC,
                labelIds: ['INBOX'],
            },
        });
        console.log('GMAIL WATCH STARTED:', response.data);
        if (response.data.expiration) {
            this.storage.saveWatchExpiration(response.data.expiration.toString());
        }
        if (response.data.historyId) {
            this.storage.saveLastHistoryId(response.data.historyId.toString());
        }
        return response.data;
    }
    async getHistory(startHistoryId) {
        const auth = this.getOAuthClient();
        const gmail = googleapis_1.google.gmail({
            version: 'v1',
            auth,
        });
        const history = await gmail.users.history.list({
            userId: 'me',
            startHistoryId,
            historyTypes: [
                'messageAdded',
            ],
        });
        return history.data;
    }
    async getMessage(messageId) {
        const auth = this.getOAuthClient();
        const gmail = googleapis_1.google.gmail({
            version: 'v1',
            auth,
        });
        const message = await gmail.users.messages.get({
            userId: 'me',
            id: messageId,
        });
        return message.data;
    }
    parseEmail(message) {
        const headers = message.payload?.headers || [];
        const getHeader = (name) => headers.find((h) => h.name === name)?.value;
        let body = '';
        const parts = message.payload?.parts || [];
        for (const part of parts) {
            if (part.mimeType ===
                'text/plain') {
                if (part.body?.data) {
                    body = Buffer.from(part.body.data, 'base64').toString();
                }
                break;
            }
        }
        if (!body &&
            message.payload?.body?.data) {
            body = Buffer.from(message.payload.body.data, 'base64').toString();
        }
        return {
            id: message.id,
            threadId: message.threadId,
            subject: getHeader('Subject'),
            from: getHeader('From'),
            to: getHeader('To'),
            date: getHeader('Date'),
            snippet: message.snippet,
            body,
        };
    }
    async processHistory(historyId) {
        try {
            const lastHistoryId = this.storage.getLastHistoryId();
            const history = await this.getHistory(lastHistoryId || historyId);
            const histories = history.history || [];
            for (const item of histories) {
                const messagesAdded = item.messagesAdded || [];
                for (const added of messagesAdded) {
                    const msg = added.message;
                    if (!msg?.id) {
                        continue;
                    }
                    const messageId = msg.id;
                    if (this.storage.isProcessedMessage(messageId)) {
                        continue;
                    }
                    const fullMessage = await this.getMessage(messageId);
                    const parsedEmail = this.parseEmail(fullMessage);
                    console.log('PARSED EMAIL:', parsedEmail);
                    this.storage.saveProcessedMessage(messageId);
                }
            }
            this.storage.saveLastHistoryId(historyId.toString());
        }
        catch (error) {
            console.error('PROCESS HISTORY ERROR:', error);
        }
    }
    async handleWebhook(body) {
        try {
            console.log('PUBSUB BODY:', body);
            const base64Data = body.message?.data;
            if (!base64Data) {
                return {
                    success: false,
                    message: 'No PubSub data received',
                };
            }
            const decoded = JSON.parse(Buffer.from(base64Data, 'base64').toString());
            console.log('DECODED PUBSUB:', decoded);
            if (!decoded.historyId) {
                return {
                    success: false,
                    message: 'No historyId found',
                };
            }
            const historyId = decoded.historyId.toString();
            await this.processHistory(historyId);
            return {
                success: true,
            };
        }
        catch (error) {
            console.error('WEBHOOK ERROR:', error);
            return {
                success: false,
                error: error.message,
            };
        }
    }
};
exports.GmailService = GmailService;
exports.GmailService = GmailService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [gmail_storage_1.GmailStorage])
], GmailService);
//# sourceMappingURL=gmail.service.js.map