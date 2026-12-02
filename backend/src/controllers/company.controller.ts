import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import * as companyService from '../services/company.service.js';

import {
  createCompanySchema,
  updateCompanySchema,
  companyQuerySchema,
  companyIdSchema,
} from '../schemas/company.schema.js';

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

export function createCompany(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const input = createCompanySchema.parse(req.body);

    const company = companyService.createCompany(
      getUserId(req),
      input,
    );

    sendSuccess(
      res,
      company,
      '기업 프로필이 등록되었습니다.',
      201,
    );
  } catch (error) {
    next(error);
  }
}

export function getMyCompany(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const company = companyService.getMyCompany(
      getUserId(req),
    );

    sendSuccess(res, company);
  } catch (error) {
    next(error);
  }
}

export function updateCompany(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const input = updateCompanySchema.parse(req.body);

    const company = companyService.updateCompany(
      getUserId(req),
      input,
    );

    sendSuccess(
      res,
      company,
      '기업 프로필이 수정되었습니다.',
    );
  } catch (error) {
    next(error);
  }
}

export function getCompanies(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const query = companyQuerySchema.parse(req.query);

    const companies = companyService.getCompanies(
      getUserId(req),
      query,
    );

    sendSuccess(res, companies);
  } catch (error) {
    next(error);
  }
}

export function getCompanyById(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const companyId = companyIdSchema.parse(
      req.params.id,
    );

    const company = companyService.getCompanyById(
      companyId,
    );

    sendSuccess(res, company);
  } catch (error) {
    next(error);
  }
}

export function getRecommendations(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const companies =
      companyService.getRecommendations(
        getUserId(req),
      );

    sendSuccess(
      res,
      companies,
      '추천 기업 조회에 성공했습니다.',
    );
  } catch (error) {
    next(error);
  }
}