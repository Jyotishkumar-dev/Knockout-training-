import { v2 as cloudinary } from 'cloudinary';

/**
 * Configure and initialize Cloudinary SDK.
 */
export const getCloudinary = () => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName.trim(),
      api_key: apiKey.trim(),
      api_secret: apiSecret.trim(),
      secure: true,
    });
  }

  return cloudinary;
};

/**
 * Safe status check of Cloudinary environment credentials.
 * Never exposes the api_secret.
 */
export const checkCloudinaryConfig = () => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  const isConfigured = Boolean(
    cloudName &&
    apiKey &&
    apiSecret &&
    cloudName !== 'your_cloudinary_cloud_name' &&
    apiKey !== 'your_cloudinary_api_key'
  );

  return {
    isConfigured,
    cloudName: isConfigured ? cloudName : null,
    apiKeyConfigured: Boolean(apiKey && apiKey !== 'your_cloudinary_api_key'),
    status: isConfigured ? 'ready' : 'unconfigured',
    message: isConfigured
      ? `Cloudinary configured for cloud: ${cloudName}`
      : 'Cloudinary credentials are not configured or using placeholders in server/.env',
  };
};

export default getCloudinary();
