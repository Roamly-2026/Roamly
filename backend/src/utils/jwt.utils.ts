import crypto from 'crypto';
import { CookieOptions, Response } from 'express';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { config } from '../config/env.config';
import { UserPayload } from '../types/express';

export const REFRESH_TOKEN_COOKIE_NAME = 'refresh_token';

export interface CustomTokenPayload extends JwtPayload {
  uuid: string;
}

export interface GeneratedRefreshToken {
  rawToken: string;
  tokenHash: string;
  expiresAt: Date;
}

export const generateAccessToken = (payload: { uuid: string }): string => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.accessExpiresIn as SignOptions['expiresIn'],
    algorithm: 'HS256',
  });
};

export const verifyToken = (token: string): UserPayload => {
  return jwt.verify(token, config.jwt.secret) as UserPayload;
};

export const hashRefreshToken = (rawToken: string): string => {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
};

export const generateRefreshToken = (): GeneratedRefreshToken => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashRefreshToken(rawToken);
  const expiresAt = new Date(Date.now() + config.jwt.refreshExpiresDays * 24 * 60 * 60 * 1000);

  return { rawToken, tokenHash, expiresAt };
};

const getRefreshCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: config.cookie.secure,
  sameSite: config.cookie.sameSite,
  path: config.cookie.path,
});

export const setRefreshTokenCookie = (res: Response, rawToken: string, expiresAt: Date): void => {
  res.cookie(REFRESH_TOKEN_COOKIE_NAME, rawToken, {
    ...getRefreshCookieOptions(),
    expires: expiresAt,
  });
};

export const clearRefreshTokenCookie = (res: Response): void => {
  res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, getRefreshCookieOptions());
};
