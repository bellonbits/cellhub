import { CryptoUtil } from '../../src/common/utilities/crypto.util';

describe('CryptoUtil', () => {
  it('should hash passwords using Argon2id and verify correctly', async () => {
    const plain = 'CellHub@FaithSecure2026!';
    const hash = await CryptoUtil.hashPassword(plain);

    expect(hash).toBeDefined();
    expect(hash).toContain('$argon2id$');

    const isValid = await CryptoUtil.verifyPassword(hash, plain);
    expect(isValid).toBe(true);

    const isInvalid = await CryptoUtil.verifyPassword(hash, 'WrongPassword123');
    expect(isInvalid).toBe(false);
  });

  it('should generate high-entropy random tokens of specified lengths', () => {
    const token32 = CryptoUtil.generateRandomToken(32);
    expect(token32).toBeDefined();
    expect(token32.length).toBe(64); // 32 bytes hex = 64 chars

    const sessionToken = CryptoUtil.generateSessionToken();
    expect(sessionToken).toBeDefined();
    expect(sessionToken.length).toBeGreaterThan(40);
  });

  it('should produce deterministic HMAC token hashes with server secret', () => {
    const token = 'sample-random-token-xyz';
    const secret = 'cellhub_master_secret_32bytes_min!';

    const hash1 = CryptoUtil.hashToken(token, secret);
    const hash2 = CryptoUtil.hashToken(token, secret);

    expect(hash1).toBe(hash2);
    expect(hash1).not.toBe(token);
  });

  it('should perform constant-time string comparisons', () => {
    const tokenA = 'abc1234567890def';
    const tokenB = 'abc1234567890def';
    const tokenC = 'abc1234567890deg';

    expect(CryptoUtil.constantTimeEqual(tokenA, tokenB)).toBe(true);
    expect(CryptoUtil.constantTimeEqual(tokenA, tokenC)).toBe(false);
  });

  it('should correctly encrypt and decrypt sensitive MFA secrets using AES-256-GCM', () => {
    const secretKey = 'encryption-key-for-mfa-secrets!';
    const secret = 'JBSWY3DPEHPK3PXP';

    const encrypted = CryptoUtil.encrypt(secret, secretKey);
    expect(encrypted).not.toBe(secret);
    expect(encrypted.split(':').length).toBe(3); // iv:tag:ciphertext

    const decrypted = CryptoUtil.decrypt(encrypted, secretKey);
    expect(decrypted).toBe(secret);
  });
});
