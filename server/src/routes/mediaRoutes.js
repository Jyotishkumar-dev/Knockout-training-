import express from 'express';
import {
  uploadAvatar,
  removeAvatar,
  getGallery,
  uploadGalleryItem,
  deleteGalleryItem,
  getSignedUploadSignature,
  getCloudinaryStatus,
} from '../controllers/mediaController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import {
  uploadAvatarMiddleware,
  uploadGalleryMiddleware,
  handleUploadError,
} from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Public Gallery Route
router.get('/gallery', getGallery);

// Protected User Avatar Routes
router.post(
  '/users/profile/avatar',
  protect,
  handleUploadError(uploadAvatarMiddleware),
  uploadAvatar
);
router.delete('/users/profile/avatar', protect, removeAvatar);

// Admin-Only Gallery Management
router.post(
  '/admin/gallery',
  protect,
  adminOnly,
  handleUploadError(uploadGalleryMiddleware),
  uploadGalleryItem
);
router.delete('/admin/gallery/:id', protect, adminOnly, deleteGalleryItem);

// Signed Upload Signature Generator (Role-enforced in controller)
router.post('/signature', protect, getSignedUploadSignature);

// Cloudinary Diagnostics (Admin Only)
router.get('/status', protect, adminOnly, getCloudinaryStatus);

export default router;
