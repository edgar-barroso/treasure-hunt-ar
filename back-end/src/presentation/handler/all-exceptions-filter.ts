import { 
  UnauthorizedError 
} from '@/application/error/UnauthorizedError';
import { 
  UserAlreadyExistError 
} from '@/application/error/UserAlreadyExistError';
import { 
  UserNotFoundError 
} from '@/application/error/UserNotFoundError';
import { 
  ItemNotFoundError 
} from '@/application/error/ItemNotFoundError';
import { 
  ValidationError 
} from '@/domain/error/ValidationError';

import { ArgumentsHost, Catch } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { ItemAlreadyCollectedError } from '@/application/error/ItemAlreadyCollectedError';

@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  private readonly errorStatusMap = {
    [UserAlreadyExistError.name]: 409,
    [UserNotFoundError.name]: 404,
    [ItemNotFoundError.name]: 404,
    [ValidationError.name]: 400,
    [UnauthorizedError.name]: 401,
    [ItemAlreadyCollectedError.name]: 400,
  };

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    if (exception instanceof Error) {
      const statusCode = this.errorStatusMap[exception.constructor.name];
      
      if (statusCode) {
        response
          .status(statusCode)
          .json({ statusCode, message: exception.message });
        return;
      }
    }
    super.catch(exception, host);
  }
}