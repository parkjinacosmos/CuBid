import { Router } from 'express';

import * as requestController from '../controllers/request.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/', requestController.createRequest);

router.get(
  '/sent',
  requestController.getSentRequests,
);

router.get(
  '/received',
  requestController.getReceivedRequests,
);

router.patch(
  '/:id/accept',
  requestController.acceptRequest,
);

router.patch(
  '/:id/reject',
  requestController.rejectRequest,
);

export default router;