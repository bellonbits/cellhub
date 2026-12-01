import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PostsService, CreatePostDto, CreateCommentDto } from './posts.service';
import { SessionAuthGuard } from '../../common/guards/session-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ReactionType } from '@prisma/client';

@ApiTags('Feed & Posts')
@Controller()
@UseGuards(SessionAuthGuard)
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get('feed')
  @ApiOperation({ summary: 'Get unified personalized feed' })
  async getFeed(
    @CurrentUser('id') userId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ) {
    return await this.postsService.getFeed(userId, 'all', cursor, limit ? +limit : 20);
  }

  @Get('feed/following')
  @ApiOperation({ summary: 'Get posts from followed believers' })
  async getFollowingFeed(
    @CurrentUser('id') userId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ) {
    return await this.postsService.getFeed(userId, 'following', cursor, limit ? +limit : 20);
  }

  @Get('feed/discover')
  @ApiOperation({ summary: 'Discover public posts from across the fellowship' })
  async getDiscoverFeed(
    @CurrentUser('id') userId: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: number,
  ) {
    return await this.postsService.getFeed(userId, 'discover', cursor, limit ? +limit : 20);
  }

  @Post('posts')
  @ApiOperation({ summary: 'Create a new fellowship post' })
  async createPost(
    @CurrentUser('id') userId: string,
    @Body() dto: CreatePostDto,
  ) {
    return await this.postsService.createPost(userId, dto);
  }

  @Get('posts/:postId')
  @ApiOperation({ summary: 'Get post details by ID' })
  async getPost(
    @Param('postId') postId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.postsService.getPostById(postId, userId);
  }

  @Delete('posts/:postId')
  @ApiOperation({ summary: 'Delete a post (soft delete)' })
  async deletePost(
    @Param('postId') postId: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('roles') roles: string[],
  ) {
    const isModerator = roles?.includes('MODERATOR') || roles?.includes('ADMIN') || roles?.includes('SUPER_ADMIN');
    return await this.postsService.deletePost(postId, userId, isModerator);
  }

  @Post('posts/:postId/reactions')
  @ApiOperation({ summary: 'React to a post (LIKE, AMEN, LOVE, PRAY)' })
  async reactToPost(
    @Param('postId') postId: string,
    @CurrentUser('id') userId: string,
    @Body('type') type?: ReactionType,
  ) {
    return await this.postsService.reactToPost(postId, userId, type);
  }

  @Delete('posts/:postId/reactions')
  @ApiOperation({ summary: 'Remove reaction from post' })
  async removeReaction(
    @Param('postId') postId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.postsService.removeReaction(postId, userId);
  }

  @Post('posts/:postId/bookmarks')
  @ApiOperation({ summary: 'Bookmark or unbookmark a post' })
  async toggleBookmark(
    @Param('postId') postId: string,
    @CurrentUser('id') userId: string,
  ) {
    return await this.postsService.toggleBookmark(postId, userId);
  }

  @Get('posts/:postId/comments')
  @ApiOperation({ summary: 'Get comments and threaded replies for a post' })
  async getComments(@Param('postId') postId: string) {
    return await this.postsService.getComments(postId);
  }

  @Post('posts/:postId/comments')
  @ApiOperation({ summary: 'Add a comment or threaded reply' })
  async addComment(
    @Param('postId') postId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateCommentDto,
  ) {
    return await this.postsService.addComment(postId, userId, dto);
  }

  @Delete('comments/:commentId')
  @ApiOperation({ summary: 'Delete a comment' })
  async deleteComment(
    @Param('commentId') commentId: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('roles') roles: string[],
  ) {
    const isModerator = roles?.includes('MODERATOR') || roles?.includes('ADMIN') || roles?.includes('SUPER_ADMIN');
    return await this.postsService.deleteComment(commentId, userId, isModerator);
  }
}
