import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiSuccessResponse } from '../../shared/types/api-response.interface';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiSuccessResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const requestId = request.id || request.headers['x-request-id'] || 'req-' + Date.now();

    return next.handle().pipe(
      map((data) => {
        // If data is already in standard format, don't double wrap
        if (data && typeof data === 'object' && 'success' in data && 'meta' in data) {
          return data;
        }

        // Support pagination meta passed from service
        let paginationMeta = undefined;
        let finalData = data;

        if (data && typeof data === 'object' && 'items' in data && 'meta' in data) {
          finalData = data.items;
          paginationMeta = data.meta;
        }

        return {
          success: true,
          data: finalData ?? null,
          meta: {
            requestId,
            timestamp: new Date().toISOString(),
            ...(paginationMeta ? { pagination: paginationMeta } : {}),
          },
        };
      }),
    );
  }
}
