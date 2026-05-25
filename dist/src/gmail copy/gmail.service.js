"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GmailService = void 0;
const common_1 = require("@nestjs/common");
const googleapis_1 = require("googleapis");
const google_auth_library_1 = require("google-auth-library");
const cheerio = __importStar(require("cheerio"));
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
    decodeBase64(data) {
        return Buffer.from(data
            .replace(/-/g, '+')
            .replace(/_/g, '/'), 'base64').toString('utf8');
    }
    findPart(parts, mimeType) {
        for (const part of parts || []) {
            if (part.mimeType === mimeType) {
                return part;
            }
            if (part.parts) {
                const nested = this.findPart(part.parts, mimeType);
                if (nested) {
                    return nested;
                }
            }
        }
        return null;
    }
    extract(text, regex) {
        return text
            ?.match(regex)?.[1]
            ?.replace(/\s+/g, ' ')
            ?.trim();
    }
    parseEmail(message) {
        const headers = message.payload?.headers || [];
        const getHeader = (name) => headers.find((h) => h.name === name)?.value;
        const findPart = (parts, mimeType) => {
            for (const part of parts || []) {
                if (part.mimeType === mimeType) {
                    return part;
                }
                if (part.parts) {
                    const nested = findPart(part.parts, mimeType);
                    if (nested) {
                        return nested;
                    }
                }
            }
            return null;
        };
        const htmlPart = findPart(message.payload?.parts || [], 'text/html');
        const textPart = findPart(message.payload?.parts || [], 'text/plain');
        let html = '';
        let body = '';
        if (htmlPart?.body?.data) {
            html = this.decodeBase64(htmlPart.body.data);
        }
        if (textPart?.body?.data) {
            body = this.decodeBase64(textPart.body.data);
        }
        const $ = cheerio.load(html);
        const tourName = $('b')
            .first()
            .text()
            .trim() || null;
        let packageName = null;
        $('tr').each((_, row) => {
            const cols = $(row).find('td');
            const key = $(cols[0]).text().trim();
            const value = $(cols[1]).text().trim();
            if (key === 'Package Name') {
                packageName = value;
            }
        });
        let tripDate = null;
        $('tr').each((_, row) => {
            const cols = $(row).find('td');
            const key = $(cols[0]).text().trim();
            const value = $(cols[1]).text().trim();
            if (key === 'Trip Date') {
                tripDate = value;
            }
        });
        let travellers = null;
        $('tr').each((_, row) => {
            const cols = $(row).find('td');
            const key = $(cols[0]).text().trim();
            const value = $(cols[1]).text().trim();
            if (key === 'Travellers') {
                travellers = value;
            }
        });
        let adult = null;
        $('tr').each((_, row) => {
            const cols = $(row).find('td');
            const key = $(cols[0]).text().trim();
            const value = $(cols[1]).text().trim();
            if (key === 'Adult') {
                adult = value;
            }
        });
        let child = null;
        $('tr').each((_, row) => {
            const cols = $(row).find('td');
            const key = $(cols[0]).text().trim();
            const value = $(cols[1]).text().trim();
            if (key === 'Child 5-11 Yrs') {
                child = value;
            }
        });
        let infant = null;
        $('tr').each((_, row) => {
            const cols = $(row).find('td');
            const key = $(cols[0]).text().trim();
            const value = $(cols[1]).text().trim();
            if (key === 'Infant 1-4 Yrs FOC') {
                infant = value;
            }
        });
        let totalPrice = null;
        $('tr').each((_, row) => {
            const cols = $(row).find('td');
            const key = $(cols[0]).text().trim();
            const value = $(cols[1]).text().trim();
            if (key === 'Total') {
                totalPrice = value;
            }
        });
        let customerName = null;
        $('tr').each((_, row) => {
            const cols = $(row).find('td');
            const key = $(cols[0]).text().trim();
            const value = $(cols[1]).text().trim();
            if (key === 'Name') {
                customerName = value;
            }
        });
        let customerEmail = null;
        $('tr').each((_, row) => {
            const cols = $(row).find('td');
            const key = $(cols[0]).text().trim();
            const value = $(cols[1]).text().trim();
            if (key === 'Email') {
                customerEmail = value;
            }
        });
        let address = null;
        $('tr').each((_, row) => {
            const cols = $(row).find('td');
            const key = $(cols[0]).text().trim();
            const value = $(cols[1]).text().trim();
            if (key === 'Billing Address') {
                address = value;
            }
        });
        let city = null;
        $('tr').each((_, row) => {
            const cols = $(row).find('td');
            const key = $(cols[0]).text().trim();
            const value = $(cols[1]).text().trim();
            if (key === 'City') {
                city = value;
            }
        });
        let country = null;
        $('tr').each((_, row) => {
            const cols = $(row).find('td');
            const key = $(cols[0]).text().trim();
            const value = $(cols[1]).text().trim();
            if (key === 'Country') {
                country = value;
            }
        });
        const websiteBooking = {
            tourName,
            packageName,
            tripDate,
            travellers,
            pricing: {
                adult,
                child,
                infant,
                totalPrice,
            },
            customer: {
                name: customerName,
                email: customerEmail,
                address,
                city,
                country,
            },
        };
        console.log('WEBSITE BOOKING:', JSON.stringify(websiteBooking, null, 2));
        let bookingTable = null;
        $('table').each((_, table) => {
            const text = $(table).text();
            if (text.includes('Booking ref.') &&
                text.includes('Customer') &&
                text.includes('Product')) {
                bookingTable = table;
                return false;
            }
        });
        const bookingData = {};
        if (bookingTable) {
            $(bookingTable)
                .find('tr')
                .each((_, row) => {
                const cols = $(row).find('td');
                if (cols.length < 2) {
                    return;
                }
                const key = $(cols[0])
                    .text()
                    .replace(/\s+/g, ' ')
                    .trim();
                const value = $(cols[1])
                    .text()
                    .replace(/\s+/g, ' ')
                    .trim();
                if (!key || !value) {
                    return;
                }
                bookingData[key] =
                    value;
            });
        }
        const booking = {
            bookingRef: bookingData['Booking ref.'] || null,
            productBookingRef: bookingData['Product booking ref.'] || null,
            externalBookingRef: bookingData['Ext. booking ref'] || null,
            product: bookingData['Product'] || null,
            supplier: bookingData['Supplier'] || null,
            soldBy: bookingData['Sold by'] || null,
            bookingChannel: bookingData['Booking channel'] || null,
            customer: {
                name: bookingData['Customer'] || null,
                email: bookingData['Customer email'] || null,
                phone: bookingData['Customer phone'] || null,
            },
            tour: {
                date: bookingData['Date'] || null,
                rate: bookingData['Rate'] || null,
                pax: bookingData['PAX'] || null,
                pickup: bookingData['Pick-up'] || null,
                guidedLanguages: bookingData['Guided languages'] || null,
            },
            extras: bookingData['Extras'] || null,
            created: bookingData['Created'] || null,
            notes: bookingData['Notes'] || null,
            price: bookingData['Notes']
                ?.match(/Viator amount:\s*([A-Z]{3}\s*\d+(\.\d+)?)/)?.[1] || null,
        };
        return {
            id: message.id,
            threadId: message.threadId,
            subject: getHeader('Subject'),
            from: getHeader('From'),
            to: getHeader('To'),
            date: getHeader('Date'),
            snippet: message.snippet,
            booking,
            websiteBooking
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
                    console.log('PARSED EMAIL:', JSON.stringify(parsedEmail, null, 2));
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