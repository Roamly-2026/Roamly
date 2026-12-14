import { Router } from 'express';
import usersController from './users.controller';
import { requireAuth } from '../../middlewares/auth.middleware';
import { validateData } from '../../middlewares/validate.middleware';
import * as zodSchemas from './users.validation';

const router = Router();

router.use(requireAuth);

router.get('/me', usersController.getProfile);

router.patch(
  '/me',
  validateData(zodSchemas.updateProfileScheme, 'body'),
  usersController.updateProfile,
);

router.delete('/me', usersController.deleteProfile);

router.patch(
  '/me/password',
  validateData(zodSchemas.changePasswordScheme, 'body'),
  usersController.changePassword,
);

router.post(
  '/profile-picture/presign',
  validateData(zodSchemas.presignProfilePictureSchema, 'body'),
  usersController.presignProfilePicture,
);

router.post(
  '/profile-picture',
  validateData(zodSchemas.confirmUploadedImageSchema, 'body'),
  usersController.uploadProfilePicture,
);

router.delete('/profile-picture', usersController.deleteProfilePicture);

router.patch(
  '/me/themePreferences',
  validateData(zodSchemas.updateThemePreferencesSchema, 'body'),
  usersController.updateThemePreferences,
);

router.post(
  '/me/themePreferences/background/presign',
  validateData(zodSchemas.presignBackgroundImageSchema, 'body'),
  usersController.presignBackgroundImage,
);

router.post(
  '/me/themePreferences/background',
  validateData(zodSchemas.confirmUploadedImageSchema, 'body'),
  usersController.uploadBackgroundImage,
);

export default router;
