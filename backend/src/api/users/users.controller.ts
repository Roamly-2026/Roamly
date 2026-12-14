import { Request, Response } from 'express';
import * as userService from './users.service';
import { BaseController } from '../../utils/BaseController';

class UsersController extends BaseController {
  public getProfile = this.handleAsync(async (req: Request, res: Response): Promise<void> => {
    const user = res.locals.user!;

    const profile = await userService.getProfile(user.uuid);

    res.status(200).json({
      status: 'success',
      data: profile,
    });
  });

  public updateProfile = this.handleAsync(async (req: Request, res: Response): Promise<void> => {
    const user = res.locals.user!;

    const updateData = req.body;

    const updatedUser = await userService.updateProfile(user.uuid, updateData);

    res.status(200).json({
      status: 'success',
      message: 'User successfully updated!',
      data: updatedUser,
    });
  });

  public deleteProfile = this.handleAsync(async (req: Request, res: Response): Promise<void> => {
    const user = res.locals.user!;

    await userService.deleteProfile(user.uuid);

    res.status(200).json({
      status: 'success',
      message: 'User deleted successfully!',
    });
  });

  public changePassword = this.handleAsync(async (req: Request, res: Response): Promise<void> => {
    const user = res.locals.user!;

    const { oldPassword, newPassword } = req.body;

    await userService.changePassword(user.uuid, oldPassword, newPassword);

    res.status(200).json({
      status: 'success',
      message: 'Password changed successfully!',
    });
  });

  public presignProfilePicture = this.handleAsync(
    async (req: Request, res: Response): Promise<void> => {
      const { file_name, mime_type, file_size } = req.body;

      const result = await userService.presignProfilePictureUpload(file_name, mime_type, file_size);

      res.status(200).json({
        status: 'success',
        message: 'Upload URL generated successfully!',
        data: result,
      });
    },
  );

  public uploadProfilePicture = this.handleAsync(
    async (req: Request, res: Response): Promise<void> => {
      const user = res.locals.user!;
      const { file_key } = req.body;

      const updatedUser = await userService.uploadProfilePicture(user.uuid, file_key);

      res.status(200).json({
        status: 'success',
        message: 'Profile picture uploaded successfully!',
        data: updatedUser,
      });
    },
  );

  public deleteProfilePicture = this.handleAsync(
    async (req: Request, res: Response): Promise<void> => {
      const user = res.locals.user!;

      const updatedUserInfo = await userService.deleteProfilePicture(user.uuid);

      res.status(200).json({
        status: 'success',
        message: 'Profile picture deleted successfully!',
        data: updatedUserInfo,
      });
    },
  );

  public updateThemePreferences = this.handleAsync(
    async (req: Request, res: Response): Promise<void> => {
      const user = res.locals.user!;

      const updatedUser = await userService.updateThemePreferences(user.uuid, req.body);

      res.status(200).json({
        status: 'success',
        message: 'Theme preferences updated successfully!',
        data: updatedUser,
      });
    },
  );

  public presignBackgroundImage = this.handleAsync(
    async (req: Request, res: Response): Promise<void> => {
      const { file_name, mime_type, file_size } = req.body;

      const result = await userService.presignBackgroundImageUpload(
        file_name,
        mime_type,
        file_size,
      );

      res.status(200).json({
        status: 'success',
        message: 'Upload URL generated successfully!',
        data: result,
      });
    },
  );

  public uploadBackgroundImage = this.handleAsync(
    async (req: Request, res: Response): Promise<void> => {
      const user = res.locals.user!;
      const { file_key } = req.body;

      const updatedUser = await userService.uploadBackgroundImage(user.uuid, file_key);

      res.status(200).json({
        status: 'success',
        message: 'Background image uploaded successfully!',
        data: updatedUser,
      });
    },
  );
}

export default new UsersController();
