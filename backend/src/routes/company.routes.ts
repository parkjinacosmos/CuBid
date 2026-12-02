import { Router } from 'express';

import * as companyController from '../controllers/company.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/', companyController.createCompany);
router.get('/', companyController.getCompanies);

router.get('/me', companyController.getMyCompany);
router.patch('/me', companyController.updateCompany);

router.get(
  '/recommendations',
  companyController.getRecommendations,
);

router.get('/:id', companyController.getCompanyById);

export default router;