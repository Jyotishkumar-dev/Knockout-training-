import { v2 as cloudinary } from 'cloudinary';
import { getCloudinary, checkCloudinaryConfig } from '../config/cloudinary.js';

/**
 * Upload an image buffer directly to Cloudinary using a stream.
 *
 * @param {Buffer} buffer - In-memory file buffer from multer
 * @param {Object} options - Upload options
 * @param {string} options.folder - Destination folder (e.g. 'knockout/avatars')
 * @param {Array} [options.transformation] - Cloudinary transformation chain
 * @param {string} [options.publicId] - Optional explicit public ID
 * @returns {Promise<{ secure_url: string, public_id: string, width: number, height: number, format: string, bytes: number }>}
 */
export const uploadImageBuffer = async (buffer, options = {}) => {
  const cld = getCloudinary();
  const config = checkCloudinaryConfig();

  if (!config.isConfigured) {
    throw new Error('Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env.');
  }

  const uploadOptions = {
    folder: options.folder || 'knockout/general',
    resource_type: 'image',
    ...(options.transformation && { transformation: options.transformation }),
    ...(options.publicId && { public_id: options.publicId }),
  };

  return new Promise((resolve, reject) => {
    const uploadStream = cld.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error) {
        console.error('[CloudinaryService] Stream upload error:', error.message);
        return reject(new Error(error.message || 'Image upload to Cloudinary failed'));
      }
      resolve({
        secure_url: result.secure_url,
        public_id: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        bytes: result.bytes,
      });
    });

    uploadStream.end(buffer);
  });
};

/**
 * Delete a Cloudinary asset by public ID.
 *
 * @param {string} publicId - Cloudinary public ID
 * @returns {Promise<{ result: string }>}
 */
export const deleteCloudinaryAsset = async (publicId) => {
  if (!publicId) return { result: 'not_found' };

  const cld = getCloudinary();
  const config = checkCloudinaryConfig();

  if (!config.isConfigured) {
    console.warn('[CloudinaryService] Cloudinary not configured; skipping asset deletion.');
    return { result: 'skipped' };
  }

  try {
    const result = await cld.uploader.destroy(publicId, { invalidate: true });
    return result;
  } catch (err) {
    console.error(`[CloudinaryService] Failed to delete asset ${publicId}:`, err.message);
    // Do not throw so parent operations aren't broken by secondary cleanup failures
    return { result: 'error', error: err.message };
  }
};

/**
 * Generate authenticated signed upload parameters for direct client uploads.
 * Never exposes the API secret to the client.
 *
 * @param {Object} params
 * @param {string} params.folder - Destination folder
 * @param {string} [params.tags] - Optional tags
 * @returns {Object} Signed parameters for direct POST to Cloudinary
 */
export const generateSignedUploadParams = ({ folder = 'knockout/general', tags = '' } = {}) => {
  const config = checkCloudinaryConfig();
  if (!config.isConfigured) {
    throw new Error('Cloudinary is not configured. Upload signature generation unavailable.');
  }

  const cld = getCloudinary();
  const timestamp = Math.round(new Date().getTime() / 1000);
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  const paramsToSign = {
    timestamp,
    folder,
    ...(tags && { tags }),
  };

  const signature = cld.utils.api_sign_request(paramsToSign, apiSecret);

  return {
    signature,
    timestamp,
    apiKey: process.env.CLOUDINARY_API_KEY?.trim(),
    cloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    folder,
  };
};
