import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import crypto from 'crypto';
import path from 'node:path';
import { config } from '../config/env.config';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { logger } from '../config/logger.config';

// initializing public client with S3 compatible settings
const publicS3Client = new S3Client({
  region: 'auto',
  endpoint: config.r2.endpoint,
  credentials: {
    accessKeyId: config.r2.publicAccessKeyId,
    secretAccessKey: config.r2.publicSecretAccessKey,
  },
  requestChecksumCalculation: 'WHEN_REQUIRED',
});

const privateS3Client = new S3Client({
  region: 'auto',
  endpoint: config.r2.endpoint,
  credentials: {
    accessKeyId: config.r2.privateAccessKeyId,
    secretAccessKey: config.r2.privateSecretAccessKey,
  },
  requestChecksumCalculation: 'WHEN_REQUIRED',
});

// helpers ---------------------------------------------
// presigned PUT url for upload
const generateUploadUrl = async (
  client: S3Client,
  bucketName: string,
  originalFileName: string,
  mimeType: string,
  fileSize: number,
  folder: string,
): Promise<{ uploadUrl: string; fileKey: string }> => {
  const extension = path.extname(originalFileName);
  const fileKey = `${folder}/${crypto.randomUUID()}${extension}`;

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: fileKey,
    ContentType: mimeType,
    ContentLength: fileSize,
  });

  // link expires in 5 minutes
  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });

  return { uploadUrl, fileKey };
};

// checking if the file is really uploaded to the cloud
const getFileMetadataFromCloud = async (
  client: S3Client,
  bucketName: string,
  fileKey: string,
): Promise<{ size: number; contentType: string | undefined } | null> => {
  try {
    const command = new HeadObjectCommand({
      Bucket: bucketName,
      Key: fileKey,
    });

    const response = await client.send(command);

    return {
      size: response.ContentLength ?? 0,
      contentType: response.ContentType,
    };
  } catch {
    return null;
  }
};

// public ----------------------------------------------

// public upload url generator
export const generatePublicUploadUrl = async (
  originalFileName: string,
  mimeType: string,
  fileSize: number,
  folder: string = 'profiles',
): Promise<{ uploadUrl: string; fileKey: string; publicUrl: string }> => {
  const { uploadUrl, fileKey } = await generateUploadUrl(
    publicS3Client,
    config.r2.publicBucketName,
    originalFileName,
    mimeType,
    fileSize,
    folder,
  );

  return {
    uploadUrl,
    fileKey,
    publicUrl: `${config.r2.publicUrl}/${fileKey}`,
  };
};

export const getPublicFileMetadataFromCloud = (
  fileKey: string,
): Promise<{ size: number; contentType: string | undefined } | null> =>
  getFileMetadataFromCloud(publicS3Client, config.r2.publicBucketName, fileKey);

// delete file from cloud
export const deletePublicFileFromCloud = async (publicUrl: string): Promise<void> => {
  try {
    // get the file name (key) out of the URL
    const baseUrl = `${config.r2.publicUrl}/`;
    const key = publicUrl.replace(baseUrl, '');

    // delete command
    const command = new DeleteObjectCommand({
      Bucket: config.r2.publicBucketName,
      Key: key,
    });

    await publicS3Client.send(command);
  } catch (error) {
    logger.error({ err: error }, 'Public file could not be deleted from R2');
  }
};

// private ---------------------------------------------
// private upload url generator
export const generatePrivateUploadUrl = (
  originalFileName: string,
  mimeType: string,
  fileSize: number,
  folder: string = 'documents',
): Promise<{ uploadUrl: string; fileKey: string }> =>
  generateUploadUrl(
    privateS3Client,
    config.r2.privateBucketName,
    originalFileName,
    mimeType,
    fileSize,
    folder,
  );

export const getPrivateFileMetadataFromCloud = (
  fileKey: string,
): Promise<{ size: number; contentType: string | undefined } | null> =>
  getFileMetadataFromCloud(privateS3Client, config.r2.privateBucketName, fileKey);

// get a URL that let's the user check his private document for 1 day
export const getPrivatePresignedUrl = async (fileKey: string): Promise<string> => {
  const command = new GetObjectCommand({
    Bucket: config.r2.privateBucketName,
    Key: fileKey,
  });

  // URL is live for 1 day
  return await getSignedUrl(privateS3Client, command, { expiresIn: 60 * 60 * 24 });
};

// download URL
export const generateDownloadLink = async (
  fileKey: string,
  originalFileName: string,
): Promise<string> => {
  const command = new GetObjectCommand({
    Bucket: config.r2.privateBucketName,
    Key: fileKey,
    // tell the browser to download this
    ResponseContentDisposition: `attachment; filename="${originalFileName}"`,
  });

  // URL lives for 5 minutes
  return await getSignedUrl(privateS3Client, command, { expiresIn: 300 });
};

// delete file from cloud
export const deletePrivateFilesFromCloud = async (fileKeys: string[]): Promise<void> => {
  if (fileKeys.length === 0) {
    return;
  }

  try {
    // delete command
    const command = new DeleteObjectsCommand({
      Bucket: config.r2.privateBucketName,
      Delete: {
        Objects: fileKeys.map((key: string) => ({ Key: key })),
        Quiet: true,
      },
    });

    await privateS3Client.send(command);
  } catch (error) {
    logger.error(
      {
        err: error,
        fileCount: fileKeys.length,
      },
      'Private files could not be deleted from R2',
    );
  }
};
