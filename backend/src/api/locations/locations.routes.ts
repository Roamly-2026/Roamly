import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import { validateData } from '../../middlewares/validate.middleware';
import * as zodSchemas from './locations.validation';
import locationsController from './locations.controller';
import { requireGroupAccess } from '../../middlewares/permission.middleware';

const router = Router();

router.use(requireAuth);

router.get('/sharing', locationsController.getGlobalSharingStatus);

router.patch(
  '/sharing',
  validateData(zodSchemas.disableAllLocationSharingSchema, 'body'),
  locationsController.disableAllLocationSharing,
);

router.get(
  '/:groupUuid',
  validateData(zodSchemas.groupUuidParamSchema, 'params'),
  requireGroupAccess,
  locationsController.getGroupLocations,
);

router.patch(
  '/:groupUuid/sharing',
  validateData(zodSchemas.groupUuidParamSchema, 'params'),
  validateData(zodSchemas.toggleLocationSharingSchema, 'body'),
  requireGroupAccess,
  locationsController.toggleLocationSharing,
);

export default router;
