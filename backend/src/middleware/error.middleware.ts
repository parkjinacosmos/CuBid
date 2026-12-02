import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import { ZodError } from 'zod';
import { AppError } from '../utils/app-error.js';
import { sendError } from '../utils/response.js';

export function notFoundHandler(
  _req: Request,
  res: Response,
): void {
  sendError(res, '존재하지 않는 API 경로입니다.', 404);
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof AppError) {
    sendError(res, error.message, error.statusCode);
    return;
  }

  if (error instanceof ZodError) {
    const message = error.issues
      .map((issue) => issue.message)
      .join(', ');

    sendError(res, message, 400);
    return;
  }

  if (
    error instanceof SyntaxError &&
    'status' in error &&
    error.status === 400
  ) {
    sendError(res, '잘못된 JSON 요청입니다.', 400);
    return;
  }

  console.error(error);

  sendError(
    res,
    '서버 내부 오류가 발생했습니다.',
    500,
  );
}