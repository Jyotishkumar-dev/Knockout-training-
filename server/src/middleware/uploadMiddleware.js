import multer from 'multer';

// In-memory buffer storage so files never touch local disk
const storage = multer.memoryStorage();

// Allowed image MIME types
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error('Invalid file type. Only JPEG, PNG, and WebP images are allowed.');
    error.statusCode = 400;
    cb(error, false);
  }
};

/**
 * Avatar upload middleware (Max 5MB)
 */
export const uploadAvatarMiddleware = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter,
}).single('avatar');

/**
 * Gallery image upload middleware (Max 10MB)
 */
export const uploadGalleryMiddleware = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter,
}).single('image');

/**
 * Error handling wrapper for Multer upload middleware.
 * Ensures consistent JSON error responses on file validation failures.
 */
export const handleUploadError = (multerMiddleware) => {
  return (req, res, next) => {
    multerMiddleware(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'File size exceeds maximum allowed limit (5MB for avatar, 10MB for gallery).',
          });
        }
        return res.status(400).json({
          success: false,
          message: `Upload error: ${err.message}`,
        });
      }

      if (err) {
        return res.status(err.statusCode || 400).json({
          success: false,
          message: err.message || 'File upload validation failed',
        });
      }

      next();
    });
  };
};
