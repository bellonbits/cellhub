import { Module } from '@nestjs/common';
import { VideosController } from './videos.controller';
import { VideosService } from './videos.service';
import { VideosPolicy } from './videos.policy';
import { VideosProcessor } from './videos.processor';

@Module({
  controllers: [VideosController],
  providers: [VideosService, VideosPolicy, VideosProcessor],
  exports: [VideosService, VideosPolicy, VideosProcessor],
})
export class VideosModule {}
