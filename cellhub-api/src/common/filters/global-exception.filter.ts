import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { FastifyReply, FastifyRequest } from 'fastify';
import { ApiErrorResponse } from '../../shared/types/api-response.interface';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();
    const request = ctx.getRequest<FastifyRequest>();

    const requestId = (request.id as string) || (request.headers['x-request-id'] as string) || 'req-' + Date.now();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorCode = 'INTERNAL_SERVER_ERROR';
    let message = 'An unexpected server error occurred. Please try again later.';
    let details: any[] = [];

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const errorObj = res as Record<string, any>;
        message = errorObj.message || exception.message;
        errorCode = errorObj.error || exception.name || 'HTTP_ERROR';

        if (Array.isArray(errorObj.message)) {
          // Class validator error array
          errorCode = 'VALIDATION_ERROR';
          message = 'The supplied information is invalid';
          details = errorObj.message.map((msg: string) => ({ message: msg }));
        } else if (errorObj.details) {
          details = Array.isArray(errorObj.details) ? errorObj.details : [errorObj.details];
        }
      }
    } else if (exception && typeof exception === 'object') {
      const err = exception as any;
      // Prisma unique constraint violation (P2002)
      if (err.code === 'P2002') {
        status = HttpStatus.CONFLICT;
        errorCode = 'DUPLICATE_RESOURCE';
        const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'Resource';
        message = `${target} already exists.`;
      } else if (err.code === 'P2025') {
        status = HttpStatus.NOT_FOUND;
        errorCode = 'RESOURCE_NOT_FOUND';
        message = 'The requested resource was not found.';
      } else {
        // Unknown internal exception: Log securely without leaking to user
        this.logger.error(`Unhandled internal exception [${requestId}]:`, err.stack || err);
      }
    }

    const errorResponse: ApiErrorResponse = {
      success: false,
      error: {
        code: errorCode.toUpperCase().replace(/\s+/g, '_'),
        message,
        ...(details.length > 0 ? { details } : {}),
      },
      meta: {
        requestId,
        timestamp: new Date().toISOString(),
      },
    };

    response.status(status).send(errorResponse);
  }
}
