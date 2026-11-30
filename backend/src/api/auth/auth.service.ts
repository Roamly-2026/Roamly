import prisma from '../../prisma';
import { Prisma, users } from '@prisma/client';
import { hashPassword, validatePassword } from '../../utils/password.utils';
import {
  BadRequestError,
  ConflictError,
  EmailDeliveryError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from '../../utils/ServerError';
import * as sendMail from '../shared/email.service';
import crypto from 'crypto';
import { logger } from '../../config/logger.config';
import { config } from '../../config/env.config';
import { generateAccessToken, generateRefreshToken, hashRefreshToken } from '../../utils/jwt.utils';

export interface SessionTokensResult {
  accessToken: string;
  rawRefreshToken: string | null;
  expiresAt: Date | null;
}

// 6 characters long code
const generateOtp = (): string => crypto.randomInt(100000, 1000000).toString();

export const registerUser = async (
  username: string,
  email: string,
  password: string,
  phone_number?: string,
): Promise<void> => {
  // does the email already exist
  const existingUser = await prisma.users.findUnique({ where: { email } });

  if (existingUser) {
    throw new ConflictError('This email address is already in use!');
  }

  // is the phone number already in use
  if (phone_number) {
    const existingPhoneNumber = await prisma.users.findUnique({
      where: {
        phone_number,
      },
    });

    if (existingPhoneNumber) {
      throw new ConflictError('This phone number is already in use!');
    }
  }

  const hashedPasswd = await hashPassword(password);

  const otp = generateOtp();

  // it lives for only 15 minutes
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  // using upsert so if someone registers twice
  // before verifying the email address we just update
  await prisma.pending_users.upsert({
    where: {
      email,
    },
    update: {
      username,
      password: hashedPasswd,
      phone_number: phone_number ? phone_number : null,
      otp,
      expires_at: expiresAt,
    },
    create: {
      email,
      username,
      password: hashedPasswd,
      phone_number: phone_number ? phone_number : null,
      otp,
      expires_at: expiresAt,
    },
  });

  try {
    await sendMail.sendOtpEmail(email, otp, username);
  } catch (error: unknown) {
    logger.error({ err: error }, 'Registration email could not be sent');

    throw new EmailDeliveryError('Failed to send email, please try again later!');
  }
};

// resend the Otp email
export const resendVerificationEmail = async (email: string): Promise<void> => {
  const pendingUser = await prisma.pending_users.findUnique({ where: { email } });

  if (!pendingUser) {
    throw new NotFoundError('There is no pending verification with this email!');
  }

  const newOtp = generateOtp();

  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.pending_users.update({
    where: {
      email,
    },
    data: {
      otp: newOtp,
      expires_at: expiresAt,
    },
  });

  try {
    await sendMail.sendOtpEmail(email, newOtp, pendingUser.username);
  } catch (error: unknown) {
    logger.error({ err: error }, 'Verification email could not be resent');

    throw new EmailDeliveryError('Failed to send email, please try again later!');
  }
};

export const verifyEmailAndCreateUser = async (email: string, otp: string): Promise<users> => {
  const pendingUser = await prisma.pending_users.findUnique({
    where: {
      email,
    },
  });

  if (!pendingUser) {
    throw new BadRequestError('Invalid or expired code!');
  }
  if (pendingUser.otp !== otp) {
    throw new BadRequestError('Incorrect code!');
  }
  if (pendingUser.expires_at < new Date()) {
    throw new BadRequestError('This code has already expired! You should ask for a new one!');
  }

  const newUser = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const createdUser = await tx.users.create({
      data: {
        email: pendingUser.email,
        username: pendingUser.username,
        password: pendingUser.password,
        phone_number: pendingUser.phone_number ? pendingUser.phone_number : null,
      },
    });

    await tx.pending_users.delete({
      where: {
        email,
      },
    });

    return createdUser;
  });

  return newUser;
};

export const loginUser = async (email: string, password: string): Promise<users> => {
  const user = await prisma.users.findUnique({
    where: {
      email: email,
    },
  });

  if (!user) {
    throw new UnauthorizedError('Incorrect email or password!');
  }

  const isMatch = await validatePassword(password, user.password);

  if (!isMatch) {
    throw new UnauthorizedError('Incorrect email or password!');
  }

  return user;
};

export const issueSessionTokens = async (user: users): Promise<SessionTokensResult> => {
  const { rawToken, tokenHash, expiresAt } = generateRefreshToken();
  const familyId = crypto.randomUUID();

  await prisma.refreshToken.create({
    data: {
      token: tokenHash,
      userId: user.user_id,
      familyId,
      expiresAt,
    },
  });

  const accessToken = generateAccessToken({ uuid: user.uuid });

  return {
    accessToken,
    rawRefreshToken: rawToken,
    expiresAt,
  };
};

export const refreshAuthSession = async (rawToken: string): Promise<SessionTokensResult> => {
  const tokenHash = hashRefreshToken(rawToken);
  const record = await prisma.refreshToken.findUnique({
    where: { token: tokenHash },
    include: { user: true },
  });

  if (!record) {
    throw new UnauthorizedError('Invalid refresh token!');
  }

  const now = new Date();

  if (record.revoked) {
    const withinGracePeriod =
      record.replacedByTokenId !== null &&
      record.revokedAt !== null &&
      now.getTime() - record.revokedAt.getTime() <= config.jwt.refreshGracePeriodMs;

    if (withinGracePeriod) {
      const activeFamilyToken = await prisma.refreshToken.findFirst({
        where: {
          familyId: record.familyId,
          revoked: false,
          expiresAt: { gt: now },
        },
      });

      if (activeFamilyToken) {
        // Concurrent multi-tab refresh within grace period: issue access token without overwriting cookie
        return {
          accessToken: generateAccessToken({ uuid: record.user.uuid }),
          rawRefreshToken: null,
          expiresAt: null,
        };
      }
    }

    // Reuse detected outside grace period or after explicit revocation: revoke entire token family
    await prisma.refreshToken.updateMany({
      where: {
        familyId: record.familyId,
        revoked: false,
      },
      data: {
        revoked: true,
        revokedAt: now,
        replacedByTokenId: null,
      },
    });

    throw new ForbiddenError('Refresh token has been revoked!');
  }

  if (record.expiresAt < now) {
    throw new UnauthorizedError('Refresh token has expired!');
  }

  const {
    rawToken: newRawToken,
    tokenHash: newTokenHash,
    expiresAt: newExpiresAt,
  } = generateRefreshToken();

  const rotated = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const newRecord = await tx.refreshToken.create({
      data: {
        token: newTokenHash,
        userId: record.userId,
        familyId: record.familyId,
        expiresAt: newExpiresAt,
      },
    });

    const updatedOld = await tx.refreshToken.updateMany({
      where: {
        id: record.id,
        revoked: false,
      },
      data: {
        revoked: true,
        revokedAt: now,
        replacedByTokenId: newRecord.id,
      },
    });

    if (updatedOld.count === 0) {
      // Another request won the exact sub-millisecond race: clean up the unused child token
      await tx.refreshToken.delete({ where: { id: newRecord.id } });
      return false;
    }

    return true;
  });

  if (!rotated) {
    return {
      accessToken: generateAccessToken({ uuid: record.user.uuid }),
      rawRefreshToken: null,
      expiresAt: null,
    };
  }

  return {
    accessToken: generateAccessToken({ uuid: record.user.uuid }),
    rawRefreshToken: newRawToken,
    expiresAt: newExpiresAt,
  };
};

export const revokeRefreshToken = async (rawToken?: string): Promise<void> => {
  if (!rawToken) {
    return;
  }

  const tokenHash = hashRefreshToken(rawToken);
  const record = await prisma.refreshToken.findUnique({
    where: { token: tokenHash },
    select: { familyId: true },
  });

  if (!record) {
    return;
  }

  const now = new Date();
  await prisma.refreshToken.updateMany({
    where: {
      familyId: record.familyId,
      revoked: false,
    },
    data: {
      revoked: true,
      revokedAt: now,
      replacedByTokenId: null,
    },
  });
};

export const requestForgottenPasswordReset = async (email: string): Promise<void> => {
  const user = await prisma.users.findUnique({
    where: {
      email,
    },
  });

  // not revealing whether the email is registered or not
  if (!user) {
    // throw new NotFoundError('There is no registered user with this email address!');
    return;
  }

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  // upsert -> if the user already requested a code we just override it
  await prisma.password_resets.upsert({
    where: {
      email,
    },
    update: {
      otp,
      expires_at: expiresAt,
    },
    create: {
      email,
      otp,
      expires_at: expiresAt,
    },
  });

  // sending code in email
  try {
    await sendMail.sendPasswordResetEmail(email, otp, user.username);
  } catch (error: unknown) {
    logger.error({ err: error }, 'Password reset email could not be sent');

    throw new EmailDeliveryError('Failed to send email, please try again later!');
  }
};

export const resetForgottenPassword = async (
  email: string,
  otp: string,
  newPassword: string,
): Promise<void> => {
  const resetRequest = await prisma.password_resets.findUnique({
    where: {
      email,
    },
  });

  if (!resetRequest) {
    throw new BadRequestError('Invalid or expired code!');
  }
  if (resetRequest.otp !== otp) {
    throw new BadRequestError('Incorrect code!');
  }
  if (resetRequest.expires_at < new Date()) {
    throw new BadRequestError('This code has already expired! You should request a new one!');
  }

  const hashedNewPassword = await hashPassword(newPassword);
  const now = new Date();

  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const updatedUser = await tx.users.update({
      where: {
        email,
      },
      data: {
        password: hashedNewPassword,
      },
    });

    await tx.refreshToken.updateMany({
      where: {
        userId: updatedUser.user_id,
        revoked: false,
      },
      data: {
        revoked: true,
        revokedAt: now,
        replacedByTokenId: null,
      },
    });

    await tx.password_resets.delete({
      where: {
        email,
      },
    });
  });
};
