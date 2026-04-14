import { createHash } from 'node:crypto';

import { getServerEnv } from '@/lib/server/env';

function buildSignature(params: Record<string, string>, apiSecret: string) {
  const signatureSource = Object.entries(params)
    .filter(([, value]) => value.length > 0)
    .sort(([leftKey], [rightKey]) => leftKey.localeCompare(rightKey))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  return createHash('sha1').update(`${signatureSource}${apiSecret}`).digest('hex');
}

export function getCloudinarySettings() {
  const env = getServerEnv();

  if (
    !env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  ) {
    throw new Error('Cloudinary is not configured.');
  }

  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    apiSecret: env.CLOUDINARY_API_SECRET,
    folder: env.CLOUDINARY_UPLOAD_FOLDER,
  };
}

export async function uploadToCloudinary(file: File) {
  const { apiKey, apiSecret, cloudName, folder } = getCloudinarySettings();
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = buildSignature({ folder, timestamp }, apiSecret);
  const formData = new FormData();

  formData.append('file', file);
  formData.append('api_key', apiKey);
  formData.append('folder', folder);
  formData.append('timestamp', timestamp);
  formData.append('signature', signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    },
  );

  if (!response.ok) {
    const message = await response.text().catch(() => '');
    throw new Error(message || 'Unable to upload the profile picture.');
  }

  const payload = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
  };

  if (!payload.secure_url) {
    throw new Error('Cloudinary did not return an image URL.');
  }

  return {
    url: payload.secure_url,
    publicId: payload.public_id ?? null,
  };
}
