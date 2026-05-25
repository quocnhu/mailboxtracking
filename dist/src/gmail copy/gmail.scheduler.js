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
exports.GmailScheduler = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const gmail_service_1 = require("./gmail.service");
let GmailScheduler = class GmailScheduler {
    gmailService;
    constructor(gmailService) {
        this.gmailService = gmailService;
    }
    async onModuleInit() {
        try {
            console.log('INITIALIZING GMAIL WATCH...');
            await this.gmailService.startWatch();
            console.log('GMAIL WATCH READY');
        }
        catch (error) {
            console.error('INIT WATCH ERROR:', error);
        }
    }
    async renewWatch() {
        try {
            console.log('RENEWING GMAIL WATCH...');
            await this.gmailService.startWatch();
            console.log('GMAIL WATCH RENEWED');
        }
        catch (error) {
            console.error('RENEW WATCH ERROR:', error);
        }
    }
};
exports.GmailScheduler = GmailScheduler;
__decorate([
    (0, schedule_1.Cron)('0 */12 * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], GmailScheduler.prototype, "renewWatch", null);
exports.GmailScheduler = GmailScheduler = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [gmail_service_1.GmailService])
], GmailScheduler);
//# sourceMappingURL=gmail.scheduler.js.map