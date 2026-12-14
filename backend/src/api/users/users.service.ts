import prisma from '../../prisma';
import { hashPassword, validatePassword } from '../../utils/password.utils';
import { UpdateProfileInput, userProfileInfo, userProfileSelect } from '../../types/users.types';
import { BadRequestError } from '../../utils/ServerError';
import {
  deletePublicFileFromCloud,
  deletePrivateFilesFromCloud,
  getPrivatePresignedUrl,
  generatePublicUploadUrl,
  getPublicFileMetadataFromCloud,
  generatePrivateUploadUrl,
  getPrivateFileMetadataFromCloud,
} from '../../utils/storage.util';
import { config } from '../../config/env.config';
import * as FILE_CONSTANTS from '../../constants/files.constants';
import { SYSTEM_ROLES } from '../../constants/roles.constants';
import { Prisma } from '@prisma/client';
import {
  BACKGROUND_TYPES,
  BackgroundType,
  ColorMode,
  ThemePalette,
} from '../../constants/theme.constants';

const resolveUserBackground = async (user: userProfileInfo): Promise<userProfileInfo> => {
  if (user.background_type === BACKGROUND_TYPES.CUSTOM && user.background_value) {
    const signedUrl = await getPrivatePresignedUrl(user.background_value);
    return {
      ...user,
      background_value: signedUrl,
    };
  }

  return user;
};

const verifyUploadedImage = async (
  fileKey: string,
  expectedFolder: FILE_CONSTANTS.BucketFolderName,
  maxSizeBytes: number,
  isPublic: boolean,
): Promise<void> => {
  if (!fileKey.startsWith(`${expectedFolder}/`) || fileKey.includes('..')) {
    throw new BadRequestError('Invalid file key!');
  }

  const metadata = isPublic
    ? await getPublicFileMetadataFromCloud(fileKey)
    : await getPrivateFileMetadataFromCloud(fileKey);

  if (!metadata) {
    throw new BadRequestError('Uploaded file was not found in storage!');
  }

  const deleteUploaded = async (): Promise<void> => {
    if (isPublic) {
      await deletePublicFileFromCloud(`${config.r2.publicUrl}/${fileKey}`);
    } else {
      await deletePrivateFilesFromCloud([fileKey]);
    }
  };

  const normalizedMimeType = metadata.contentType?.split(';')[0]?.trim();

  if (
    !normalizedMimeType ||
    !(FILE_CONSTANTS.ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(normalizedMimeType)
  ) {
    await deleteUploaded();
    throw new BadRequestError('Uploaded file type is not allowed!');
  }

  if (metadata.size <= 0 || metadata.size > maxSizeBytes) {
    await deleteUploaded();
    throw new BadRequestError('Uploaded file size exceeds the allowed limit!');
  }
};

export const getProfile = async (uuid: string): Promise<userProfileInfo> => {
  const user = await prisma.users.findFirstOrThrow({
    where: {
      uuid: uuid,
    },
    select: userProfileSelect,
  });

  return resolveUserBackground(user);
};

export const updateProfile = async (
  userUuid: string,
  updateData: UpdateProfileInput,
): Promise<userProfileInfo> => {
  const updatedUser = await prisma.users.update({
    where: {
      uuid: userUuid,
    },
    data: updateData,
    select: userProfileSelect,
  });

  return resolveUserBackground(updatedUser);
};

export const deleteProfile = async (userUuid: string): Promise<void> => {
  const user = await prisma.users.findFirstOrThrow({
    where: {
      uuid: userUuid,
    },
  });

  const usersAllProfiles = await prisma.group_profiles.findMany({
    where: {
      user_id: user.user_id,
    },
    include: {
      groups: {
        include: {
          _count: {
            select: {
              group_profiles: true,
            },
          },
        },
      },
    },
  });

  const singleMemberGroupsToDelete: number[] = [];
  const multiMemberGroupsToDecrement: number[] = [];

  for (const profile of usersAllProfiles) {
    const group = profile.groups;

    if (profile.system_role === SYSTEM_ROLES.OWNER) {
      if (group._count.group_profiles > 1) {
        throw new BadRequestError(
          `Cannot delete profile. You own the group "${group.name}", which still has other members. Delete the group first.`,
        );
      }

      singleMemberGroupsToDelete.push(group.group_id);
    } else {
      multiMemberGroupsToDecrement.push(group.group_id);
    }
  }

  const transactionOperations: Prisma.PrismaPromise<unknown>[] = [];

  for (const groupId of singleMemberGroupsToDelete) {
    transactionOperations.push(
      //  delete is needed instead of delete many because delete many does not show erorrs, just gives back a 0
      prisma.groups.delete({
        where: {
          group_id: groupId,
          group_profiles: {
            some: {
              user_id: user.user_id,
              system_role: SYSTEM_ROLES.OWNER,
            },
            none: {
              user_id: {
                not: user.user_id,
              },
            },
          },
        },
      }),
    );
  }

  if (multiMemberGroupsToDecrement.length > 0) {
    transactionOperations.push(
      prisma.groups.updateMany({
        where: {
          group_id: {
            in: multiMemberGroupsToDecrement,
          },
          group_profiles: {
            some: {
              user_id: user.user_id,
            },
          },
        },
        data: {
          current_size: { decrement: 1 },
        },
      }),
    );
  }

  transactionOperations.push(
    prisma.users.delete({
      where: {
        uuid: userUuid,
      },
    }),
  );

  await prisma.$transaction(transactionOperations);
};

export const changePassword = async (
  userUuid: string,
  oldPassword: string,
  newPassword: string,
): Promise<void> => {
  const user = await prisma.users.findFirstOrThrow({
    where: {
      uuid: userUuid,
    },
  });

  const isPasswordValid = await validatePassword(oldPassword, user.password);

  if (!isPasswordValid) {
    throw new BadRequestError('Old password invalid!');
  }

  const hashedPassword = await hashPassword(newPassword);
  const now = new Date();

  await prisma.$transaction([
    prisma.users.update({
      where: {
        user_id: user.user_id,
      },
      data: {
        password: hashedPassword,
      },
    }),
    // Revoke active sessions when password changes (no grace period)
    prisma.refreshToken.updateMany({
      where: {
        userId: user.user_id,
        revoked: false,
      },
      data: {
        revoked: true,
        revokedAt: now,
        replacedByTokenId: null,
      },
    }),
  ]);
};

export const presignProfilePictureUpload = async (
  fileName: string,
  mimeType: string,
  fileSize: number,
): Promise<{ upload_url: string; file_key: string }> => {
  const { uploadUrl, fileKey } = await generatePublicUploadUrl(
    fileName,
    mimeType,
    fileSize,
    FILE_CONSTANTS.BUCKET_FOLDER_NAME.PROFILES,
  );

  return { upload_url: uploadUrl, file_key: fileKey };
};

export const uploadProfilePicture = async (
  userUuid: string,
  fileKey: string,
): Promise<userProfileInfo> => {
  await verifyUploadedImage(
    fileKey,
    FILE_CONSTANTS.BUCKET_FOLDER_NAME.PROFILES,
    FILE_CONSTANTS.MAX_PROFILE_PICTURE_SIZE,
    true,
  );

  const user = await prisma.users.findFirstOrThrow({
    where: { uuid: userUuid },
  });

  const cloudPublicUrl = `${config.r2.publicUrl}/${fileKey}`;
  const oldProfileImageUrl = user.profile_image_url;
  let updatedUser: userProfileInfo;

  try {
    updatedUser = await prisma.users.update({
      where: { user_id: user.user_id },
      data: { profile_image_url: cloudPublicUrl },
      select: userProfileSelect,
    });
  } catch (err) {
    await deletePublicFileFromCloud(cloudPublicUrl);
    throw err;
  }

  // if the user already had a profile picture we delete the old one
  if (oldProfileImageUrl) {
    await deletePublicFileFromCloud(oldProfileImageUrl);
  }

  return resolveUserBackground(updatedUser);
};

export const deleteProfilePicture = async (userUuid: string): Promise<userProfileInfo> => {
  const user = await prisma.users.findUniqueOrThrow({
    where: {
      uuid: userUuid,
    },
  });

  if (!user.profile_image_url) {
    throw new BadRequestError('User does not have a profile picture to remove!');
  }

  await deletePublicFileFromCloud(user.profile_image_url);

  const updatedUser = await prisma.users.update({
    where: {
      user_id: user.user_id,
    },
    data: {
      profile_image_url: null,
    },
    select: userProfileSelect,
  });

  return resolveUserBackground(updatedUser);
};

export const updateThemePreferences = async (
  userUuid: string,
  preferences: {
    theme_palette?: ThemePalette;
    background_type?: BackgroundType;
    background_value?: string | null;
    color_mode?: ColorMode;
  },
): Promise<userProfileInfo> => {
  const user = await prisma.users.findUniqueOrThrow({
    where: {
      uuid: userUuid,
    },
  });

  const shouldDeleteOldCustomBg =
    user.background_type === BACKGROUND_TYPES.CUSTOM &&
    user.background_value &&
    preferences.background_type &&
    preferences.background_type !== BACKGROUND_TYPES.CUSTOM;

  if (preferences.background_type === BACKGROUND_TYPES.CUSTOM) {
    throw new BadRequestError('Custom backgrounds can only be set by uploading an image!');
  }

  // background_value is only written together with a background_type, so a stored
  // custom file key can never be swapped for an arbitrary one.
  const nextBackgroundValue = !preferences.background_type
    ? undefined
    : preferences.background_type === BACKGROUND_TYPES.PRESET
      ? preferences.background_value
      : null;

  const updatedUser = await prisma.users.update({
    where: {
      user_id: user.user_id,
    },
    data: {
      theme_palette: preferences.theme_palette,
      color_mode: preferences.color_mode,
      background_type: preferences.background_type,
      background_value: nextBackgroundValue,
    },
    select: userProfileSelect,
  });

  if (shouldDeleteOldCustomBg && user.background_value) {
    await deletePrivateFilesFromCloud([user.background_value]).catch(() => {});
  }

  return resolveUserBackground(updatedUser);
};

export const presignBackgroundImageUpload = async (
  fileName: string,
  mimeType: string,
  fileSize: number,
): Promise<{ upload_url: string; file_key: string }> => {
  const { uploadUrl, fileKey } = await generatePrivateUploadUrl(
    fileName,
    mimeType,
    fileSize,
    FILE_CONSTANTS.BUCKET_FOLDER_NAME.BACKGROUNDS,
  );

  return { upload_url: uploadUrl, file_key: fileKey };
};

export const uploadBackgroundImage = async (
  userUuid: string,
  fileKey: string,
): Promise<userProfileInfo> => {
  await verifyUploadedImage(
    fileKey,
    FILE_CONSTANTS.BUCKET_FOLDER_NAME.BACKGROUNDS,
    FILE_CONSTANTS.MAX_BACKGROUND_IMAGE_SIZE,
    false,
  );

  const user = await prisma.users.findUniqueOrThrow({
    where: { uuid: userUuid },
  });

  const oldCustomBg =
    user.background_type === BACKGROUND_TYPES.CUSTOM ? user.background_value : null;

  let updatedUser: userProfileInfo;

  try {
    updatedUser = await prisma.users.update({
      where: { user_id: user.user_id },
      data: {
        background_type: BACKGROUND_TYPES.CUSTOM,
        background_value: fileKey,
      },
      select: userProfileSelect,
    });
  } catch (err) {
    await deletePrivateFilesFromCloud([fileKey]).catch(() => {});
    throw err;
  }

  if (oldCustomBg) {
    await deletePrivateFilesFromCloud([oldCustomBg]).catch(() => {});
  }

  return resolveUserBackground(updatedUser);
};
