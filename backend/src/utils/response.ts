import type { Response } from 'express';

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = '요청이 성공적으로 처리되었습니다.',
  statusCode = 200,
): Response {
  return res.status(statusCode).json({
    success: true,
    data,
    message,
  });
}

export function sendError(
  res: Response,
  message: string,
  statusCode = 500,
): Response {
  return res.status(statusCode).json({
    success: false,
    data: null,
    message,
  });
}