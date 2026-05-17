import { Injectable } from '@nestjs/common';
import { google } from 'googleapis';
import { GoogleAuth } from 'google-auth-library';
import { GmailStorage } from './gmail.storage';

@Injectable()
export class GmailService {
  private oauth2Client;

  constructor(
    private readonly storage: GmailStorage,
  ) {

    // =========================================
    // EXPLICIT GOOGLE CLOUD AUTH
    // =========================================
    const googleAuth = new GoogleAuth({
      keyFile:
        process.env
          .GOOGLE_APPLICATION_CREDENTIALS,
      scopes: [
        'https://www.googleapis.com/auth/cloud-platform',
      ],
    });

    console.log(
      'GOOGLE APPLICATION CREDENTIALS:',
      process.env
        .GOOGLE_APPLICATION_CREDENTIALS,
    );

    // =========================================
    // GOOGLE OAUTH CLIENT
    // =========================================
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI,
    );
  }

  // =========================================
  // GENERATE GOOGLE LOGIN URL
  // =========================================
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

  // =========================================
  // EXCHANGE CODE -> TOKENS
  // =========================================
  async getTokens(code: string) {
    const { tokens } =
      await this.oauth2Client.getToken(code);

    // =========================================
    // SAVE REFRESH TOKEN
    // =========================================
    if (tokens.refresh_token) {
      this.storage.saveRefreshToken(
        tokens.refresh_token,
      );

      console.log(
        'REFRESH TOKEN SAVED',
      );
    }

    return tokens;
  }

  // =========================================
  // LOAD OAUTH CLIENT
  // =========================================
  getOAuthClient() {
    const refreshToken =
      this.storage.getRefreshToken();

    this.oauth2Client.setCredentials({
      refresh_token: refreshToken,
    });

    return this.oauth2Client;
  }

  // =========================================
  // START OR RENEW GMAIL WATCH
  // =========================================
  async startWatch() {
    const auth = this.getOAuthClient();

    const gmail = google.gmail({
      version: 'v1',
      auth,
    });

    const response =
      await gmail.users.watch({
        userId: 'me',
        requestBody: {
          topicName:
            process.env
              .GOOGLE_PUBSUB_TOPIC,
          labelIds: ['INBOX'],
        },
      });

    console.log(
      'GMAIL WATCH STARTED:',
      response.data,
    );

    // =========================================
    // SAVE WATCH EXPIRATION
    // =========================================
    if (response.data.expiration) {
      this.storage.saveWatchExpiration(
        response.data.expiration.toString(),
      );
    }

    // =========================================
    // SAVE INITIAL HISTORY ID
    // =========================================
    if (response.data.historyId) {
      this.storage.saveLastHistoryId(
        response.data.historyId.toString(),
      );
    }

    return response.data;
  }

  // =========================================
  // GET GMAIL HISTORY
  // =========================================
  async getHistory(
    startHistoryId: string,
  ) {
    const auth = this.getOAuthClient();

    const gmail = google.gmail({
      version: 'v1',
      auth,
    });

    const history =
      await gmail.users.history.list({
        userId: 'me',
        startHistoryId,
        historyTypes: [
          'messageAdded',
        ],
      });

    return history.data;
  }

  // =========================================
  // GET FULL EMAIL
  // =========================================
  async getMessage(
    messageId: string,
  ) {
    const auth = this.getOAuthClient();

    const gmail = google.gmail({
      version: 'v1',
      auth,
    });

    const message =
      await gmail.users.messages.get({
        userId: 'me',
        id: messageId,
      });

    return message.data;
  }

  // =========================================
  // PARSE EMAIL CONTENT
  // =========================================
  parseEmail(message: any) {
    const headers =
      message.payload?.headers || [];

    const getHeader = (
      name: string,
    ) =>
      headers.find(
        (h: any) => h.name === name,
      )?.value;

    // =========================================
    // EXTRACT EMAIL BODY
    // =========================================
    let body = '';

    const parts =
      message.payload?.parts || [];

    for (const part of parts) {

      // =========================================
      // TEXT BODY
      // =========================================
      if (
        part.mimeType ===
        'text/plain'
      ) {

        if (part.body?.data) {
          body = Buffer.from(
            part.body.data,
            'base64',
          ).toString();
        }

        break;
      }
    }

    // =========================================
    // FALLBACK BODY
    // =========================================
    if (
      !body &&
      message.payload?.body?.data
    ) {
      body = Buffer.from(
        message.payload.body.data,
        'base64',
      ).toString();
    }

    return {
      id: message.id,
      threadId:
        message.threadId,

      subject:
        getHeader('Subject'),

      from:
        getHeader('From'),

      to:
        getHeader('To'),

      date:
        getHeader('Date'),

      snippet:
        message.snippet,

      body,
    };
  }

  // =========================================
  // PROCESS HISTORY EVENTS
  // =========================================
  async processHistory(
    historyId: string,
  ) {
    try {

      // =========================================
      // LOAD PREVIOUS HISTORY ID
      // =========================================
      const lastHistoryId =
        this.storage.getLastHistoryId();

      // =========================================
      // FETCH HISTORY CHANGES
      // =========================================
      const history =
        await this.getHistory(
          lastHistoryId || historyId,
        );

      const histories =
        history.history || [];

      // =========================================
      // LOOP THROUGH HISTORY EVENTS
      // =========================================
      for (const item of histories) {

        // =========================================
        // NEW EMAILS ARE IN messagesAdded
        // =========================================
        const messagesAdded =
          item.messagesAdded || [];

        for (const added of messagesAdded) {

          // =========================================
          // REAL MESSAGE OBJECT
          // =========================================
          const msg =
            added.message;

          // =========================================
          // VALIDATE MESSAGE
          // =========================================
          if (!msg?.id) {
            continue;
          }

          const messageId =
            msg.id;

          // =========================================
          // PREVENT DUPLICATES
          // =========================================
          if (
            this.storage.isProcessedMessage(
              messageId,
            )
          ) {
            continue;
          }

          // =========================================
          // FETCH FULL EMAIL
          // =========================================
          const fullMessage =
            await this.getMessage(
              messageId,
            );

          // =========================================
          // PARSE EMAIL
          // =========================================
          const parsedEmail =
            this.parseEmail(
              fullMessage,
            );

          // =========================================
          // FINAL PARSED RESULT
          // =========================================
          console.log(
            'PARSED EMAIL:',
            parsedEmail,
          );

          // =========================================
          // SAVE PROCESSED MESSAGE
          // =========================================
          this.storage.saveProcessedMessage(
            messageId,
          );
        }
      }

      // =========================================
      // UPDATE LATEST HISTORY ID
      // =========================================
      this.storage.saveLastHistoryId(
        historyId.toString(),
      );

    } catch (error) {

      console.error(
        'PROCESS HISTORY ERROR:',
        error,
      );
    }
  }

  // =========================================
  // HANDLE PUBSUB WEBHOOK
  // =========================================
  async handleWebhook(body: any) {
    try {

      console.log(
        'PUBSUB BODY:',
        body,
      );

      const base64Data =
        body.message?.data;

      // =========================================
      // VALIDATE PUBSUB PAYLOAD
      // =========================================
      if (!base64Data) {
        return {
          success: false,
          message:
            'No PubSub data received',
        };
      }

      // =========================================
      // DECODE PUBSUB PAYLOAD
      // =========================================
      const decoded = JSON.parse(
        Buffer.from(
          base64Data,
          'base64',
        ).toString(),
      );

      console.log(
        'DECODED PUBSUB:',
        decoded,
      );

      // =========================================
      // VALIDATE HISTORY ID
      // =========================================
      if (!decoded.historyId) {
        return {
          success: false,
          message:
            'No historyId found',
        };
      }

      // =========================================
      // NORMALIZE HISTORY ID
      // =========================================
      const historyId =
        decoded.historyId.toString();

      // =========================================
      // PROCESS HISTORY SAFELY
      // =========================================
      await this.processHistory(
        historyId,
      );

      return {
        success: true,
      };

    } catch (error: any) {

      console.error(
        'WEBHOOK ERROR:',
        error,
      );

      return {
        success: false,
        error: error.message,
      };
    }
  }
}
