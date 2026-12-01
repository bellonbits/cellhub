import * as crypto from 'crypto';
import * as argon2 from 'argon2';

export class CryptoUtil {
  /**
   * Hashes a password using Argon2id with high-security memory and time cost.
   */
  static async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536, // 64 MB
      timeCost: 3,
      parallelism: 2,
    });
  }

  /**
   * Verifies a password against an Argon2id hash in constant time.
   */
  static async verifyPassword(hash: string, plain: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, plain);
    } catch {
      return false;
    }
  }

  /**
   * Generates a cryptographically strong random token of specified byte length.
   */
  static generateRandomToken(bytes: number = 32): string {
    return crypto.randomBytes(bytes).toString('hex');
  }

  /**
   * Generates a high-entropy session ID string (64 characters).
   */
  static generateSessionToken(): string {
    return crypto.randomBytes(32).toString('base64url');
  }

  /**
   * Hashes a sensitive token (session token, reset token, verification token) using HMAC-SHA256.
   * This ensures database leaks cannot be used to forge sessions or verify tokens.
   */
  static hashToken(token: string, secret: string): string {
    return crypto.createHmac('sha256', secret).update(token).digest('hex');
  }

  /**
   * Constant-time comparison to prevent timing attacks.
   */
  static constantTimeEqual(a: string, b: string): boolean {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  }

  /**
   * Normalizes an email address (lowercase, trim).
   */
  static normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  /**
   * Encrypts sensitive string using AES-256-GCM (e.g. MFA secret).
   */
  static encrypt(plaintext: string, secretKey: string): string {
    const key = crypto.createHash('sha256').update(secretKey).digest();
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    let ciphertext = cipher.update(plaintext, 'utf8', 'hex');
    ciphertext += cipher.final('hex');
    const authTag = cipher.getAuthTag().toString('hex');
    return `${iv.toString('hex')}:${authTag}:${ciphertext}`;
  }

  /**
   * Decrypts AES-256-GCM encrypted payload.
   */
  static decrypt(encryptedPayload: string, secretKey: string): string {
    const [ivHex, authTagHex, ciphertext] = encryptedPayload.split(':');
    const key = crypto.createHash('sha256').update(secretKey).digest();
    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    let decrypted = decipher.update(ciphertext, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }
}
