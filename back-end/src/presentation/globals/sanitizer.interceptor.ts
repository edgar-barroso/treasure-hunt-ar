import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class SanitizerInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();

    // Sanitizar body (pode ser substituído)
    if (request.body) {
      request.body = this.sanitize(request.body);
    }

    // Sanitizar query params (modificar in-place, não substituir)
    if (request.query) {
      this.sanitizeInPlace(request.query);
    }

    // Sanitizar route params (modificar in-place, não substituir)
    if (request.params) {
      this.sanitizeInPlace(request.params);
    }

    return next.handle();
  }

  private sanitizeInPlace(obj: any): void {
    if (!obj || typeof obj !== 'object') return;

    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        const value = obj[key];
        if (typeof value === 'string') {
          obj[key] = this.sanitizeString(value);
        } else if (typeof value === 'object' && value !== null) {
          this.sanitizeInPlace(value);
        }
      }
    }
  }

  private sanitize(obj: any): any {
    if (typeof obj === 'string') {
      return this.sanitizeString(obj);
    }

    if (Array.isArray(obj)) {
      return obj.map((item) => this.sanitize(item));
    }

    if (obj !== null && typeof obj === 'object') {
      const sanitized: any = {};
      for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
          sanitized[key] = this.sanitize(obj[key]);
        }
      }
      return sanitized;
    }

    return obj;
  }

  private sanitizeString(str: string): string {
    // Remove tags HTML
    let sanitized = str.replace(/<script[^>]*>.*?<\/script>/gi, '');
    sanitized = sanitized.replace(/<[^>]+>/g, '');

    // Remove caracteres perigosos para SQL injection (proteção adicional)
    // O Prisma já protege contra SQL injection, mas é uma camada extra
    sanitized = sanitized.replace(/['"`;]/g, '');

    // Remove null bytes
    sanitized = sanitized.replace(/\0/g, '');

    return sanitized.trim();
  }
}
