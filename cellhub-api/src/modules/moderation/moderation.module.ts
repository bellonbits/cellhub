import { Module, Global } from '@nestjs/common';
import { ModerationController } from './moderation.controller';
import { ReportsController } from './reports.controller';
import { UsernamesController } from './usernames.controller';
import { ModerationService } from './moderation.service';
import { ModerationPolicyService } from './moderation-policy.service';
import { ModerationEngineService } from './moderation-engine.service';
import { ModerationQueueService } from './moderation-queue.service';
import { TextModerationService } from './text-moderation.service';
import { ImageModerationService } from './image-moderation.service';
import { VideoModerationService } from './video-moderation.service';
import { LinkModerationService } from './link-moderation.service';
import { UsernameModerationService } from './username-moderation.service';
import { ModerationActionsService } from './moderation-actions.service';
import { ReportingService } from './reporting.service';
import { AppealsService } from './appeals.service';
import { ModerationEventsService } from './moderation-events.service';

@Global()
@Module({
  controllers: [
    ModerationController,
    ReportsController,
    UsernamesController,
  ],
  providers: [
    ModerationService,
    ModerationPolicyService,
    ModerationEngineService,
    ModerationQueueService,
    TextModerationService,
    ImageModerationService,
    VideoModerationService,
    LinkModerationService,
    UsernameModerationService,
    ModerationActionsService,
    ReportingService,
    AppealsService,
    ModerationEventsService,
  ],
  exports: [
    ModerationService,
    ModerationEngineService,
    TextModerationService,
    LinkModerationService,
    ImageModerationService,
    VideoModerationService,
    UsernameModerationService,
    ModerationActionsService,
    ReportingService,
    AppealsService,
    ModerationQueueService,
  ],
})
export class ModerationModule {}
