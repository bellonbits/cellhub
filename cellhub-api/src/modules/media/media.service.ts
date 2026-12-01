import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CryptoUtil } from '../../common/utilities/crypto.util';
import { ModerationLifecycleStatus } from '@prisma/client';

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
];

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15MB

@Injectable()
export class MediaService {
  private readonly s3Client: S3Client;
  private readonly bucket: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    this.bucket = this.configService.get<string>('storage.bucket') || 'cellhub-media';
    this.s3Client = new S3Client({
      region: this.configService.get<string>('storage.region') || 'us-east-1',
      endpoint: this.configService.get<string>('storage.endpoint'),
      credentials: {
        accessKeyId: this.configService.get<string>('storage.accessKey') || 'minio',
        secretAccessKey: this.configService.get<string>('storage.secretKey') || 'minio123',
      },
      forcePathStyle: true,
    });
  }

  /**
   * Generates a short-lived presigned upload URL for direct client-to-S3 uploads.
   */
  async generatePresignedUploadUrl(
    uploaderId: string,
    filename: string,
    mimeType: string,
    sizeBytes: number,
    isPrivate: boolean = false,
  ) {
    if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
      throw new BadRequestException(
        `Invalid file format. Permitted types: ${ALLOWED_MIME_TYPES.join(', ')}`,
      );
    }

    if (sizeBytes > MAX_FILE_SIZE_BYTES) {
      throw new BadRequestException('File size exceeds the 15MB limit.');
    }

    const ext = filename.split('.').pop() || 'bin';
    const storageKey = `media/${Date.now()}-${CryptoUtil.generateRandomToken(12)}.${ext}`;

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: storageKey,
      ContentType: mimeType,
    });

    const uploadUrl = await getSignedUrl(this.s3Client, command, { expiresIn: 300 }); // 5 minutes

    const publicUrl = `${this.configService.get<string>('storage.endpoint')}/${this.bucket}/${storageKey}`;

    // Record asset in DB (kept in MODERATION_PENDING until verified safe)
    const asset = await this.prisma.mediaAsset.create({
      data: {
        uploaderId,
        filename,
        originalName: filename,
        mimeType,
        sizeBytes,
        storageKey,
        publicUrl,
        isPrivate,
        moderationStatus: ModerationLifecycleStatus.MODERATION_PENDING,
      },
    });

    return {
      mediaId: asset.id,
      uploadUrl,
      publicUrl,
      storageKey,
      expiresInSeconds: 300,
    };
  }

  async getMediaAsset(mediaId: string, currentUserId?: string) {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id: mediaId } });
    if (!asset) throw new NotFoundException('Media asset not found');

    if (
      (asset.moderationStatus === ModerationLifecycleStatus.REJECTED ||
        asset.moderationStatus === ModerationLifecycleStatus.QUARANTINED) &&
      asset.uploaderId !== currentUserId
    ) {
      throw new ForbiddenException('This media asset is quarantined or removed for safety.');
    }

    if (asset.isPrivate && asset.uploaderId !== currentUserId) {
      throw new ForbiddenException('Access denied to private media asset.');
    }

    return asset;
  }
}
