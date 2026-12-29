import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import type { RequestWithId } from '../middleware/request-id.middleware';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<RequestWithId>();
    const requestId = request?.requestId;

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'An unexpected error occurred. Please try again.';
    let errors: string[] | undefined;

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        message = body;
      } else if (body && typeof body === 'object') {
        const resObj = body as { message?: string | string[]; error?: string };
        if (Array.isArray(resObj.message)) {
          errors = resObj.message;
          message = resObj.message[0] || 'Validation failed';
        } else if (typeof resObj.message === 'string') {
          message = resObj.message;
        }
      }
    } else if (exception instanceof Error) {
      // Never leak internal DB/stack/secret details to clients
      this.logger.error(
        `[${requestId ?? 'no-id'}] Unhandled error on ${request?.method} ${request?.url}: ${exception.message}`,
        process.env.NODE_ENV === 'production' ? undefined : exception.stack,
      );
      if (exception.message.includes('Maximum of 12 active images')) {
        statusCode = HttpStatus.BAD_REQUEST;
        message = 'Maximum of 12 active images allowed per property.';
      }
    }

    response.status(statusCode).json({
      success: false,
      statusCode,
      message,
      ...(errors ? { errors } : {}),
      requestId,
      timestamp: new Date().toISOString(),
    });
  }
}
