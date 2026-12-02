import { Router } from 'express';

import * as matchController from '../controllers/match.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.get('/', matchController.getMatches);

export default router;