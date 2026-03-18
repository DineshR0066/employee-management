import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : { message: 'Internal server error' };

    const errorResponse =
      typeof exceptionResponse === 'string'
        ? { statusCode: status, message: exceptionResponse, error: 'Error' }
        : {
            statusCode: status,
            message: (exceptionResponse as any).message || 'Error',
            error: (exceptionResponse as any).error || 'Error',
          };

    response.status(status).json(errorResponse);
  }
}
