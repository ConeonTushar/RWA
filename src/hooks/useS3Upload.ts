import { useState } from 'react';
import '../../crypto-polyfill';
import 'react-native-url-polyfill/auto';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { FetchHttpHandler } from '@smithy/fetch-http-handler';
import { Buffer } from 'buffer';
import RNFS from 'react-native-fs';
import {
  AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY,
  AWS_REGION,
  AWS_BUCKET_NAME,
  NEXT_PUBLIC_AWS_ACCESS_KEY_ID,
  NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY,
  NEXT_PUBLIC_AWS_REGION,
  NEXT_PUBLIC_AWS_BUCKET_NAME,
} from '@env';

(globalThis as any).Buffer = (globalThis as any).Buffer || Buffer;

const AWS_CONFIG = {
  ACCESS_KEY_ID: AWS_ACCESS_KEY_ID || NEXT_PUBLIC_AWS_ACCESS_KEY_ID,
  SECRET_ACCESS_KEY: AWS_SECRET_ACCESS_KEY || NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY,
  REGION: AWS_REGION || NEXT_PUBLIC_AWS_REGION,
  BUCKET_NAME: AWS_BUCKET_NAME || NEXT_PUBLIC_AWS_BUCKET_NAME,
};

const getS3Client = (): S3Client => {
  return new S3Client({
    region: AWS_CONFIG.REGION,
    credentials: {
      accessKeyId: AWS_CONFIG.ACCESS_KEY_ID,
      secretAccessKey: AWS_CONFIG.SECRET_ACCESS_KEY,
    },
    defaultsMode: 'standard',
    disableS3ExpressSessionAuth: true,
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
    sigv4aSigningRegionSet: [AWS_CONFIG.REGION],
    requestHandler: new FetchHttpHandler(),
  } as any);
};

export interface S3UploadFileParam {
  image: string;
  type?: string;
  fileName?: string;
}

export const useS3Upload = () => {
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadToS3 = async (
    file: S3UploadFileParam | null,
  ): Promise<string | null> => {
    if (!file?.image) return null;

    setUploadLoading(true);
    setUploadError(null);

    try {
      console.log('Reading file from:', file.image);

      let filePath = file.image;
      if (filePath.startsWith('file://')) {
        filePath = filePath.replace('file://', '');
      }

      const base64Data = await RNFS.readFile(filePath, 'base64');
      const fileBuffer = Buffer.from(base64Data, 'base64');

      const folder = 'images';
      const fileNameStr = file.fileName || `image_${Date.now()}.jpg`;
      const uniqueFileName = `${folder}/${Date.now()}-${fileNameStr.replace(
        /\s+/g,
        '_',
      )}`;

      const params = {
        Bucket: AWS_CONFIG.BUCKET_NAME,
        Key: uniqueFileName,
        Body: fileBuffer,
        ContentType: file.type || 'image/jpeg',
        ACL: 'public-read',
      };

      console.log('S3 PutObject Params:', {
        Key: params.Key,
        ContentType: params.ContentType,
      });

      const command = new PutObjectCommand(params as any);
      await getS3Client().send(command);

      const publicUrl = `https://${AWS_CONFIG.BUCKET_NAME}.s3.${AWS_CONFIG.REGION}.amazonaws.com/${uniqueFileName}`;

      console.log('S3 Upload Success:', publicUrl);
      return publicUrl;
    } catch (error: any) {
      console.error('S3 Upload Error:', error);
      setUploadError(error.message || 'Failed to upload image');
      throw error;
    } finally {
      setUploadLoading(false);
    }
  };

  return { uploadToS3, uploadLoading, uploadError };
};

export default useS3Upload;
