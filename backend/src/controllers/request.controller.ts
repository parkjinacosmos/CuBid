import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import * as requestService from '../services/request.service.js';

import {
  createRequestSchema,
  requestIdSchema,
} from '../schemas/request.schema.js';

import { sendSuccess } from '../utils/response.js';
import { AppError } from '../utils/app-error.js';

function getUserId(req: Request): number {
  if (!req.user) {
    throw new AppError(
      '로그인이 필요합니다.',
      401,
    );
  }

  return req.user.id;
}

// 협업 요청 생성
export function createRequest(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const input = createRequestSchema.parse(req.body);

    const request = requestService.createRequest(
      getUserId(req),
      input,
    );

    sendSuccess(
      res,
      request,
      '협업 요청을 보냈습니다.',
      201,
    );
  } catch (error) {
    next(error);
  }
}

// 보낸 협업 요청 조회
export function getSentRequests(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const requests = requestService.getSentRequests(
      getUserId(req),
    );

    sendSuccess(res, requests);
  } catch (error) {
    next(error);
  }
}

// 받은 협업 요청 조회
export function getReceivedRequests(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const requests =
      requestService.getReceivedRequests(
        getUserId(req),
      );

    sendSuccess(res, requests);
  } catch (error) {
    next(error);
  }
}

// 협업 요청 수락
export function acceptRequest(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const requestId = requestIdSchema.parse(
      req.params.id,
    );

    const request = requestService.acceptRequest(
      getUserId(req),
      requestId,
    );

    sendSuccess(
      res,
      request,
      '협업 요청을 수락했습니다.',
    );
  } catch (error) {
    next(error);
  }
}

// 협업 요청 거절
export function rejectRequest(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const requestId = requestIdSchema.parse(
      req.params.id,
    );

    const request = requestService.rejectRequest(
      getUserId(req),
      requestId,
    );

    sendSuccess(
      res,
      request,
      '협업 요청을 거절했습니다.',
    );
  } catch (error) {
    next(error);
  }
}