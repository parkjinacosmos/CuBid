import { Router } from 'express';

import * as skillController from '../controllers/skill.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.get(
  '/',
  authenticate,
  skillController.getSkills,
);

export default router;