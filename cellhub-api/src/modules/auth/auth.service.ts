import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { authenticator } from 'otplib';
import * as qrcode from 'qrcode';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { SessionService } from '../sessions/session.service';
import { CryptoUtil } from '../../common/utilities/crypto.util';
import {
  RegisterDto,
  LoginDto,
  VerifyEmailDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  ChangePasswordDto,
  VerifyMfaDto,
  DisableMfaDto,
} from './dto/auth.dto';
import { SystemRole } from '../../shared/constants/roles.constants';
import { UsernameModerationService } from '../moderation/username-moderation.service';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly sessionSecret: string;
  private readonly mfaEncryptionKey: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly sessionService: SessionService,
    private readonly configService: ConfigService,
    private readonly usernameModeration: UsernameModerationService,
  ) {
    this.sessionSecret =
      this.configService.get<string>('security.sessionSecret') || 'cellhub_default_session_secret_32bytes!';
    this.mfaEncryptionKey =
      this.configService.get<string>('security.mfaEncryptionKey') || 'cellhub_default_mfa_encryption_key_32bytes!';
  }

  /**
   * Register a new user account.
   */
  async register(dto: RegisterDto, ipAddress?: string, userAgent?: string) {
    const normalizedEmail = CryptoUtil.normalizeEmail(dto.email);

    // 1. Mandatory Username Format & Reservation Check
    const usernameCheck = await this.usernameModeration.checkAvailability(dto.username);
    if (!usernameCheck.isAvailable) {
      throw new ConflictException(usernameCheck.reason || 'Requested username is unavailable.');
    }

    // 2. Check duplicate normalized email
    const existingEmail = await this.prisma.user.findUnique({
      where: { normalizedEmail },
    });

    if (existingEmail) {
      throw new ConflictException('An account with this email address already exists.');
    }

    // 3. Hash password with Argon2id
    const passwordHash = await CryptoUtil.hashPassword(dto.password);

    // 4. Find default USER role
    const userRole = await this.prisma.role.findUnique({
      where: { name: SystemRole.USER },
    });

    // 5. Create user in atomic transaction
    const user = await this.prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email: dto.email.trim(),
          normalizedEmail,
          username: dto.username.trim(),
          usernameNormalized: usernameCheck.normalized,
          passwordHash,
          status: 'PENDING_VERIFICATION',
          isEmailVerified: false,
          dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
          profile: {
            create: {
              displayName: dto.displayName.trim(),
            },
          },
          ...(userRole
            ? {
                userRoles: {
                  create: { roleId: userRole.id },
                },
              }
            : {}),
          notificationPref: {
            create: {},
          },
          partnerPref: {
            create: {},
          },
        },
      });

      // 5. Create verification token (store hash only)
      const rawVerificationToken = CryptoUtil.generateRandomToken(32);
      const tokenHash = CryptoUtil.hashToken(rawVerificationToken, this.sessionSecret);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      await tx.emailVerificationToken.create({
        data: {
          userId: newUser.id,
          tokenHash,
          expiresAt,
        },
      });

      // 6. Record security audit event
      await tx.securityEvent.create({
        data: {
          userId: newUser.id,
          eventType: 'USER_REGISTERED',
          ipAddress,
          userAgent,
          detailsJson: { email: normalizedEmail, username: dto.username },
        },
      });

      return { user: newUser, verificationToken: rawVerificationToken };
    });

    this.logger.log(`User registered: ${user.user.username} (${normalizedEmail})`);

    // In development/test, return verification token directly for easy verification
    return {
      message: 'Registration successful. Please verify your email to activate your account.',
      userId: user.user.id,
      verificationTokenPreview: user.verificationToken,
    };
  }

  /**
   * Log in user with password verification, progressive lockout, and session issuance.
   */
  async login(
    dto: LoginDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<{
    sessionToken?: string;
    csrfToken?: string;
    expiresAt?: Date;
    user?: any;
    mfaRequired?: boolean;
    tempMfaToken?: string;
  }> {
    const identifier = dto.identifier.trim();
    const normalizedIdentifier = identifier.toLowerCase();

    // 1. Find user by email or username
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ normalizedEmail: normalizedIdentifier }, { username: identifier }],
      },
      include: {
        profile: true,
        mfaConfig: true,
        userRoles: {
          include: {
            role: {
              include: {
                rolePerms: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    const now = new Date();

    // Generic error helper to avoid account enumeration
    const rejectAuth = async (reason: string): Promise<never> => {
      await this.prisma.loginAttempt.create({
        data: {
          identifier,
          ipAddress: ipAddress || 'unknown',
          userAgent,
          success: false,
          failureReason: reason,
        },
      });

      if (user) {
        const attempts = user.failedLoginAttempts + 1;
        const lockoutUntil = attempts >= 5 ? new Date(now.getTime() + 15 * 60 * 1000) : null;
        await this.prisma.user.update({
          where: { id: user.id },
          data: { failedLoginAttempts: attempts, lockoutUntil },
        });
      }

      throw new UnauthorizedException('Invalid credentials. Please verify and try again.');
    };

    if (!user) {
      await rejectAuth('USER_NOT_FOUND');
      throw new UnauthorizedException('Invalid credentials. Please verify and try again.');
    }

    // 2. Check progressive lockout
    if (user.lockoutUntil && user.lockoutUntil > now) {
      const waitMinutes = Math.ceil((user.lockoutUntil.getTime() - now.getTime()) / (60 * 1000));
      throw new UnauthorizedException(
        `Account temporarily locked due to repeated failed logins. Please retry in ${waitMinutes} minutes.`,
      );
    }

    // 3. Verify status
    if (user.status === 'SUSPENDED' || user.status === 'DEACTIVATED' || user.deletedAt) {
      throw new UnauthorizedException('Account is suspended or deactivated. Contact support.');
    }

    // 4. Verify password with Argon2id
    const passwordValid = await CryptoUtil.verifyPassword(user.passwordHash, dto.password);
    if (!passwordValid) {
      await rejectAuth('INVALID_PASSWORD');
    }

    // 5. Handle MFA if enabled
    if (user.mfaConfig?.isEnabled) {
      if (!dto.mfaCode) {
        // Return MFA challenge
        const tempMfaToken = CryptoUtil.generateRandomToken(32);
        return {
          mfaRequired: true,
          tempMfaToken,
        };
      }

      // Verify MFA code
      const secret = CryptoUtil.decrypt(user.mfaConfig.secretEncrypted, this.mfaEncryptionKey);
      const isMfaValid = authenticator.verify({ token: dto.mfaCode, secret });

      if (!isMfaValid) {
        // Check recovery codes
        const codeHash = CryptoUtil.hashToken(dto.mfaCode, this.mfaEncryptionKey);
        const recoveryCode = await this.prisma.mfaRecoveryCode.findFirst({
          where: { mfaConfigId: user.mfaConfig.id, codeHash, usedAt: null },
        });

        if (!recoveryCode) {
          await rejectAuth('INVALID_MFA_CODE');
        } else {
          // Consume recovery code
          await this.prisma.mfaRecoveryCode.update({
            where: { id: recoveryCode.id },
            data: { usedAt: new Date() },
          });
        }
      }
    }

    // 6. Reset failed attempts & record success
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, lockoutUntil: null, lastLoginAt: now },
      }),
      this.prisma.loginAttempt.create({
        data: {
          identifier,
          ipAddress: ipAddress || 'unknown',
          userAgent,
          success: true,
        },
      }),
      this.prisma.securityEvent.create({
        data: {
          userId: user.id,
          eventType: 'LOGIN_SUCCESS',
          ipAddress,
          userAgent,
        },
      }),
    ]);

    // 7. Create server-side session
    const { rawToken, expiresAt } = await this.sessionService.createSession({
      userId: user.id,
      userAgent,
      ipAddress,
      isRemembered: dto.rememberMe,
    });

    // 8. Generate CSRF token
    const csrfToken = CryptoUtil.generateRandomToken(32);

    return {
      sessionToken: rawToken,
      csrfToken,
      expiresAt,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        status: user.status,
        isEmailVerified: user.isEmailVerified,
        profile: user.profile,
        roles: user.userRoles.map((ur) => ur.role.name),
      },
    };
  }

  /**
   * Log out session.
   */
  async logout(sessionToken?: string) {
    if (sessionToken) {
      const tokenHash = CryptoUtil.hashToken(sessionToken, this.sessionSecret);
      await this.sessionService.revokeSessionByHash(tokenHash, 'USER_LOGOUT');
    }
    return { message: 'Logged out successfully' };
  }

  /**
   * Verify email address.
   */
  async verifyEmail(dto: VerifyEmailDto) {
    const tokenHash = CryptoUtil.hashToken(dto.token, this.sessionSecret);

    const record = await this.prisma.emailVerificationToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new BadRequestException('Verification link is invalid or has expired.');
    }

    await this.prisma.$transaction([
      this.prisma.emailVerificationToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: { isEmailVerified: true, status: 'ACTIVE' },
      }),
      this.prisma.securityEvent.create({
        data: {
          userId: record.userId,
          eventType: 'EMAIL_VERIFIED',
        },
      }),
    ]);

    return { message: 'Email verified successfully. Your account is now active.' };
  }

  /**
   * Request password recovery link.
   */
  async forgotPassword(dto: ForgotPasswordDto, ipAddress?: string) {
    const normalizedEmail = CryptoUtil.normalizeEmail(dto.email);
    const user = await this.prisma.user.findUnique({ where: { normalizedEmail } });

    // Always return generic success to prevent email enumeration
    if (!user) {
      return { message: 'If an account exists with this email, a reset link has been dispatched.' };
    }

    const rawToken = CryptoUtil.generateRandomToken(32);
    const tokenHash = CryptoUtil.hashToken(rawToken, this.sessionSecret);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    await this.prisma.$transaction([
      this.prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      }),
      this.prisma.securityEvent.create({
        data: {
          userId: user.id,
          eventType: 'PASSWORD_RESET_REQUESTED',
          ipAddress,
        },
      }),
    ]);

    return {
      message: 'If an account exists with this email, a reset link has been dispatched.',
      resetTokenPreview: rawToken, // Provided for dev/testing
    };
  }

  /**
   * Reset password and revoke all existing sessions.
   */
  async resetPassword(dto: ResetPasswordDto, ipAddress?: string) {
    const tokenHash = CryptoUtil.hashToken(dto.token, this.sessionSecret);

    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new BadRequestException('Password reset token is invalid or has expired.');
    }

    const passwordHash = await CryptoUtil.hashPassword(dto.newPassword);

    await this.prisma.$transaction([
      this.prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash, failedLoginAttempts: 0, lockoutUntil: null },
      }),
      this.prisma.securityEvent.create({
        data: {
          userId: record.userId,
          eventType: 'PASSWORD_RESET_COMPLETED',
          ipAddress,
        },
      }),
    ]);

    // Revoke all active sessions on password reset
    await this.sessionService.revokeAllUserSessions(record.userId);

    return { message: 'Password has been reset successfully. Please log in with your new password.' };
  }

  /**
   * Change password from authenticated session.
   */
  async changePassword(userId: string, dto: ChangePasswordDto, currentSessionId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('User not found');

    const isValid = await CryptoUtil.verifyPassword(user.passwordHash, dto.currentPassword);
    if (!isValid) {
      throw new BadRequestException('Current password does not match.');
    }

    const passwordHash = await CryptoUtil.hashPassword(dto.newPassword);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { passwordHash },
      }),
      this.prisma.securityEvent.create({
        data: {
          userId,
          eventType: 'PASSWORD_CHANGED',
        },
      }),
    ]);

    // Revoke all other active sessions except current
    await this.sessionService.revokeAllUserSessions(userId, currentSessionId);

    return { message: 'Password changed successfully. All other devices have been logged out.' };
  }

  /**
   * Enroll in TOTP MFA: Generates secret, QR code, and 10 recovery codes.
   */
  async enrollMfa(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { mfaConfig: true },
    });

    if (!user) throw new BadRequestException('User not found.');

    if (user.mfaConfig?.isEnabled) {
      throw new BadRequestException('MFA is already enabled on your account.');
    }

    const secret = authenticator.generateSecret();
    const otpauthUrl = authenticator.keyuri(user.email, 'CELLHUB Fellowship', secret);
    const qrCodeDataUrl = await qrcode.toDataURL(otpauthUrl);

    // Generate 10 recovery codes
    const plainRecoveryCodes: string[] = [];
    for (let i = 0; i < 10; i++) {
      plainRecoveryCodes.push(CryptoUtil.generateRandomToken(5).toUpperCase());
    }

    const encryptedSecret = CryptoUtil.encrypt(secret, this.mfaEncryptionKey);

    await this.prisma.$transaction(async (tx) => {
      // Upsert MFA configuration
      const mfa = await tx.mfaConfiguration.upsert({
        where: { userId },
        create: {
          userId,
          secretEncrypted: encryptedSecret,
          isEnabled: false,
        },
        update: {
          secretEncrypted: encryptedSecret,
          isEnabled: false,
          confirmedAt: null,
        },
      });

      // Clear old recovery codes
      await tx.mfaRecoveryCode.deleteMany({ where: { mfaConfigId: mfa.id } });

      // Save hashed recovery codes
      for (const code of plainRecoveryCodes) {
        const codeHash = CryptoUtil.hashToken(code, this.mfaEncryptionKey);
        await tx.mfaRecoveryCode.create({
          data: {
            mfaConfigId: mfa.id,
            codeHash,
          },
        });
      }
    });

    return {
      secret,
      qrCode: qrCodeDataUrl,
      recoveryCodes: plainRecoveryCodes,
      message: 'Scan the QR code with Google Authenticator or 1Password, then confirm with a 6-digit code.',
    };
  }

  /**
   * Verify and confirm TOTP MFA activation.
   */
  async verifyMfa(userId: string, dto: VerifyMfaDto) {
    const config = await this.prisma.mfaConfiguration.findUnique({ where: { userId } });
    if (!config) throw new BadRequestException('MFA enrollment has not been initiated.');

    const secret = CryptoUtil.decrypt(config.secretEncrypted, this.mfaEncryptionKey);
    const isValid = authenticator.verify({ token: dto.code, secret });

    if (!isValid) {
      throw new BadRequestException('Invalid authentication code. Please try again.');
    }

    await this.prisma.mfaConfiguration.update({
      where: { userId },
      data: { isEnabled: true, confirmedAt: new Date() },
    });

    await this.prisma.securityEvent.create({
      data: {
        userId,
        eventType: 'MFA_ACTIVATED',
      },
    });

    return { message: 'Two-factor authentication has been successfully activated.' };
  }

  /**
   * Disable MFA with password re-authentication.
   */
  async disableMfa(userId: string, dto: DisableMfaDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { mfaConfig: true },
    });

    if (!user) throw new BadRequestException('User not found.');

    const isPasswordValid = await CryptoUtil.verifyPassword(user.passwordHash, dto.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Password verification failed.');
    }

    if (user.mfaConfig) {
      await this.prisma.$transaction([
        this.prisma.mfaRecoveryCode.deleteMany({ where: { mfaConfigId: user.mfaConfig.id } }),
        this.prisma.mfaConfiguration.delete({ where: { id: user.mfaConfig.id } }),
        this.prisma.securityEvent.create({
          data: {
            userId,
            eventType: 'MFA_DISABLED',
          },
        }),
      ]);
    }

    return { message: 'Two-factor authentication has been disabled.' };
  }
}
