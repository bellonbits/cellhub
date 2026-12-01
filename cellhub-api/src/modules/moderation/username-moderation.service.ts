import {
  Injectable,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';

export interface UsernameValidationResult {
  isValid: boolean;
  normalized: string;
  reasons: string[];
}

export interface UsernameAvailabilityResult {
  username: string;
  normalized: string;
  isAvailable: boolean;
  reason?: string;
}

@Injectable()
export class UsernameModerationService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly minLength = 3;
  private readonly maxLength = 24;
  private readonly usernameRegex = /^[a-z0-9][a-z0-9_.]*[a-z0-9]$|^[a-z0-9]{3}$/;

  /**
   * Returns standard platform username formatting rules.
   */
  getUsernameRules() {
    return {
      minLength: this.minLength,
      maxLength: this.maxLength,
      allowedCharacters: 'a-z, 0-9, underscore (_), period (.)',
      requirements: [
        'Must be between 3 and 24 characters long.',
        'Allowed characters: lowercase a-z, numbers 0-9, underscore, and dot.',
        'Must begin and end with an alphanumeric character.',
        'Cannot contain consecutive dots (..).',
        'Case-insensitive and globally unique.',
        'Cannot be a reserved system or official name.',
      ],
      cooldownDays: 14,
    };
  }

  /**
   * Validates syntactic format, forbidden characters, and structure.
   */
  validateFormat(rawUsername: string): UsernameValidationResult {
    const reasons: string[] = [];
    if (!rawUsername || typeof rawUsername !== 'string') {
      return { isValid: false, normalized: '', reasons: ['Username must be provided as a string.'] };
    }

    const trimmed = rawUsername.trim();
    const normalized = trimmed.toLowerCase();

    if (normalized.length < this.minLength || normalized.length > this.maxLength) {
      reasons.push(`Username must be between ${this.minLength} and ${this.maxLength} characters.`);
    }

    if (!/^[a-z0-9]/i.test(trimmed)) {
      reasons.push('Username must start with an alphanumeric letter or number.');
    }

    if (trimmed.endsWith('.')) {
      reasons.push('Username cannot end with a period.');
    }

    if (trimmed.includes('..')) {
      reasons.push('Username cannot contain consecutive periods (..).');
    }

    if (!/^[a-z0-9_.]+$/i.test(trimmed)) {
      reasons.push('Username contains invalid characters. Only a-z, 0-9, underscore, and dot are allowed.');
    }

    return {
      isValid: reasons.length === 0,
      normalized,
      reasons,
    };
  }

  /**
   * Checks whether a username is reserved by the platform.
   */
  async isReserved(normalizedUsername: string): Promise<boolean> {
    const reserved = await this.prisma.reservedUsername.findUnique({
      where: { username: normalizedUsername },
    });
    return !!reserved;
  }

  /**
   * Checks full availability (format + reserved + database uniqueness).
   */
  async checkAvailability(rawUsername: string): Promise<UsernameAvailabilityResult> {
    const validation = this.validateFormat(rawUsername);
    if (!validation.isValid) {
      return {
        username: rawUsername,
        normalized: validation.normalized,
        isAvailable: false,
        reason: validation.reasons[0],
      };
    }

    // Check reserved names
    const reserved = await this.isReserved(validation.normalized);
    if (reserved) {
      return {
        username: rawUsername,
        normalized: validation.normalized,
        isAvailable: false,
        reason: 'This username is reserved by the CellHub platform.',
      };
    }

    // Check database uniqueness against normalized column
    const existing = await this.prisma.user.findUnique({
      where: { usernameNormalized: validation.normalized },
    });

    if (existing) {
      return {
        username: rawUsername,
        normalized: validation.normalized,
        isAvailable: false,
        reason: 'This username is already taken.',
      };
    }

    return {
      username: rawUsername,
      normalized: validation.normalized,
      isAvailable: true,
    };
  }

  /**
   * Updates a user's username with cooldown enforcement, audit log, and atomic transaction.
   */
  async changeUsername(userId: string, newRawUsername: string, ipAddress?: string) {
    const availability = await this.checkAvailability(newRawUsername);
    if (!availability.isAvailable) {
      throw new BadRequestException(availability.reason || 'Requested username is unavailable.');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new BadRequestException('User not found.');
    }

    // Enforce 14-day change cooldown
    if (user.usernameChangedAt) {
      const daysSinceChange = (Date.now() - user.usernameChangedAt.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceChange < 14) {
        const daysRemaining = Math.ceil(14 - daysSinceChange);
        throw new ForbiddenException(`You can only change your username once every 14 days. Please wait ${daysRemaining} more day(s).`);
      }
    }

    return await this.prisma.$transaction(async (tx) => {
      // Record history
      await tx.usernameHistory.create({
        data: {
          userId,
          oldUsername: user.username,
          newUsername: newRawUsername.trim(),
          ipAddress,
        },
      });

      // Update user atomically
      const updated = await tx.user.update({
        where: { id: userId },
        data: {
          username: newRawUsername.trim(),
          usernameNormalized: availability.normalized,
          usernameChangedAt: new Date(),
        },
        select: {
          id: true,
          username: true,
          usernameNormalized: true,
          usernameChangedAt: true,
        },
      });

      return updated;
    });
  }
}
