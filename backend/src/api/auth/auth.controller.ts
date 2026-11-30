import { Request, Response } from 'express';
import * as authService from './auth.service';
import {
  clearRefreshTokenCookie,
  REFRESH_TOKEN_COOKIE_NAME,
  setRefreshTokenCookie,
} from '../../utils/jwt.utils';
import { refreshTokenValueSchema } from './auth.validation';
import { BaseController } from '../../utils/BaseController';
import { ForbiddenError, UnauthorizedError } from '../../utils/ServerError';

class AuthController extends BaseController {
  public registerUser = this.handleAsync(async (req: Request, res: Response): Promise<void> => {
    const { username, email, password, phone_number } = req.body;

    await authService.registerUser(username, email, password, phone_number);

    res.status(200).json({
      status: 'success',
      message: 'Registration initiated! Verification code was sent to the user in email!',
    });
  });

  public resendVerificationEmail = this.handleAsync(
    async (req: Request, res: Response): Promise<void> => {
      const { email } = req.body;

      await authService.resendVerificationEmail(email);

      res.status(200).json({
        status: 'success',
        message: 'A new verification code has been sent to your email!',
      });
    },
  );

  public verifyEmailAndCreateUser = this.handleAsync(
    async (req: Request, res: Response): Promise<void> => {
      const { email, otp } = req.body;

      const newUser = await authService.verifyEmailAndCreateUser(email, otp);

      res.status(201).json({
        status: 'success',
        message: `Email verified successfully! User created with username: ${newUser.username}!`,
      });
    },
  );

  public loginUser = this.handleAsync(async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;

    const validLogin = await authService.loginUser(email, password);

    if (validLogin) {
      const session = await authService.issueSessionTokens(validLogin);

      if (session.rawRefreshToken && session.expiresAt) {
        setRefreshTokenCookie(res, session.rawRefreshToken, session.expiresAt);
      }

      res.status(200).json({
        status: 'success',
        message: `Logged in succesfully as: ${validLogin.username}!`,
        accessToken: session.accessToken,
      });
    } else {
      throw new UnauthorizedError('Incorrect email or password!');
    }
  });

  public refreshToken = this.handleAsync(async (req: Request, res: Response): Promise<void> => {
    const rawCookie: unknown = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME];
    const parsedCookie = refreshTokenValueSchema.safeParse(rawCookie);

    if (!parsedCookie.success) {
      clearRefreshTokenCookie(res);
      throw new UnauthorizedError('Missing or invalid refresh token!');
    }

    try {
      const session = await authService.refreshAuthSession(parsedCookie.data);

      if (session.rawRefreshToken && session.expiresAt) {
        setRefreshTokenCookie(res, session.rawRefreshToken, session.expiresAt);
      }

      res.status(200).json({
        status: 'success',
        accessToken: session.accessToken,
      });
    } catch (error: unknown) {
      if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
        clearRefreshTokenCookie(res);
      }
      throw error;
    }
  });

  public logoutUser = this.handleAsync(async (req: Request, res: Response): Promise<void> => {
    const rawCookie: unknown = req.cookies?.[REFRESH_TOKEN_COOKIE_NAME];
    const parsedCookie = refreshTokenValueSchema.safeParse(rawCookie);

    if (parsedCookie.success) {
      await authService.revokeRefreshToken(parsedCookie.data);
    }

    clearRefreshTokenCookie(res);

    res.status(200).json({
      status: 'success',
      message: 'Logged out successfully!',
    });
  });

  public requestForgottenPasswordReset = this.handleAsync(
    async (req: Request, res: Response): Promise<void> => {
      const { email } = req.body;

      await authService.requestForgottenPasswordReset(email);

      res.status(200).json({
        status: 'success',
        message: 'If an account exists with this email, a password reset email has been sent!',
      });
    },
  );

  public resetForgottenPassword = this.handleAsync(
    async (req: Request, res: Response): Promise<void> => {
      const { email, otp, newPassword } = req.body;

      await authService.resetForgottenPassword(email, otp, newPassword);

      res.status(200).json({
        status: 'success',
        message: 'Password has been successfully reset!',
      });
    },
  );
}

export default new AuthController();
