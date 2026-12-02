import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import * as skillService from '../services/skill.service.js';
import { sendSuccess } from '../utils/response.js';

export function getSkills(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    const skills = skillService.getSkills();

    sendSuccess(
      res,
      skills,
      '역량 목록 조회에 성공했습니다.',
    );
  } catch (error) {
    next(error);
  }
}