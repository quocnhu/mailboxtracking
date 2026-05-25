import * as fs from 'fs';

export class GmailStorage {
  // =========================================
  // REFRESH TOKEN
  // =========================================
  saveRefreshToken(token: string) {
    fs.writeFileSync('storage/refresh-token.txt', token);
  }

  getRefreshToken() {
    return fs.readFileSync(
      'storage/refresh-token.txt',
      'utf8',
    );
  }

  // =========================================
  // LAST HISTORY ID
  // =========================================
  saveLastHistoryId(historyId: string) {
    fs.writeFileSync(
      'storage/last-history-id.txt',
      historyId,
    );
  }

  getLastHistoryId() {
    try {
      return fs.readFileSync(
        'storage/last-history-id.txt',
        'utf8',
      );
    } catch {
      return '';
    }
  }

  // =========================================
  // WATCH EXPIRATION
  // =========================================
  saveWatchExpiration(expiration: string) {
    fs.writeFileSync(
      'storage/watch-expiration.txt',
      expiration,
    );
  }

  getWatchExpiration() {
    try {
      return fs.readFileSync(
        'storage/watch-expiration.txt',
        'utf8',
      );
    } catch {
      return '';
    }
  }

  // =========================================
  // DUPLICATE MESSAGE PROTECTION
  // =========================================
  isProcessedMessage(messageId: string) {
    try {
      const data = fs.readFileSync(
        'storage/processed-message-ids.txt',
        'utf8',
      );

      return data.includes(messageId);
    } catch {
      return false;
    }
  }

  saveProcessedMessage(messageId: string) {
    fs.appendFileSync(
      'storage/processed-message-ids.txt',
      `${messageId}\n`,
    );
  }
}