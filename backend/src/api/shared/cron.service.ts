import cron from 'node-cron';
import prisma from '../../prisma';
import { logger } from '../../config/logger.config';
import { cleanupExpiredLocationSharing } from '../locations/locations.service';

export const startCronJobs = (): void => {
  // '0 * * * *' -> it runs at every hours first minute
  cron.schedule('0 * * * *', async () => {
    try {
      const now = new Date();

      // deleting expired reset password requests
      const resetResult = await prisma.password_resets.deleteMany({
        where: {
          expires_at: {
            lt: now,
          },
        },
      });

      // deleting expired pending email verifications
      const pendingResult = await prisma.pending_users.deleteMany({
        where: {
          expires_at: {
            lt: now,
          },
        },
      });

      // Keep expired/revoked refresh tokens for 24h after expiry so reuse detection still catches stale tokens
      const refreshCutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const refreshResult = await prisma.refreshToken.deleteMany({
        where: {
          expiresAt: {
            lt: refreshCutoff,
          },
        },
      });

      if (pendingResult.count > 0 || resetResult.count > 0 || refreshResult.count > 0) {
        logger.info(
          {
            pendingUsersDeleted: pendingResult.count,
            passwordResetsDeleted: resetResult.count,
            refreshTokensDeleted: refreshResult.count,
          },
          'Expired authentication records deleted',
        );
      }
    } catch (error: unknown) {
      logger.error({ err: error }, 'Authentication cleanup failed');
    }
  });

  // '* * * * *' -> it runs every minute
  cron.schedule('* * * * *', async () => {
    try {
      // stops expired location sharing sessions
      await cleanupExpiredLocationSharing();
    } catch (error: unknown) {
      logger.error({ err: error }, 'Expired location sharing cleanup failed');
    }
  });

  logger.info('Background processes started');
};
