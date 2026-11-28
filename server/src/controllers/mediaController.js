import User from '../models/User.js';
import GalleryItem from '../models/GalleryItem.js';
import {
  uploadImageBuffer,
  deleteCloudinaryAsset,
  generateSignedUploadParams,
} from '../services/cloudinaryService.js';
import { checkCloudinaryConfig } from '../config/cloudinary.js';

/**
 * @desc    Upload or replace athlete profile avatar
 * @route   POST /api/users/profile/avatar
 * @access  Private (Authenticated athlete)
 */
export const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an image file to upload as your profile picture',
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found',
      });
    }

    // Save reference to old avatar to clean up ONLY after successful new upload and DB update
    const previousAvatarPublicId = user.avatarPublicId;

    // 1. Upload new avatar buffer to Cloudinary
    const uploadResult = await uploadImageBuffer(req.file.buffer, {
      folder: 'knockout/avatars',
      transformation: [
        { width: 400, height: 400, crop: 'fill', gravity: 'face', quality: 'auto', fetch_format: 'auto' },
      ],
    });

    // 2. Persist new image URL and public identifier in MongoDB
    user.avatarUrl = uploadResult.secure_url;
    user.avatarPublicId = uploadResult.public_id;
    await user.save();

    // 3. Mandatory Rule: Only delete previous avatar after successful upload and DB update
    if (previousAvatarPublicId && previousAvatarPublicId !== uploadResult.public_id) {
      deleteCloudinaryAsset(previousAvatarPublicId).catch((err) => {
        console.warn(`[MediaController] Non-fatal error cleaning old avatar ${previousAvatarPublicId}:`, err.message);
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile picture updated successfully',
      avatarUrl: user.avatarUrl,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove athlete profile avatar
 * @route   DELETE /api/users/profile/avatar
 * @access  Private (Authenticated athlete)
 */
export const removeAvatar = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found',
      });
    }

    if (!user.avatarUrl && !user.avatarPublicId) {
      return res.status(200).json({
        success: true,
        message: 'No profile picture currently set',
        avatarUrl: '',
      });
    }

    const previousAvatarPublicId = user.avatarPublicId;

    // Clear fields in database first
    user.avatarUrl = '';
    user.avatarPublicId = '';
    await user.save();

    // Delete Cloudinary asset if public ID existed
    if (previousAvatarPublicId) {
      await deleteCloudinaryAsset(previousAvatarPublicId);
    }

    return res.status(200).json({
      success: true,
      message: 'Profile picture removed successfully',
      avatarUrl: '',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatarUrl: '',
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get active gym gallery items
 * @route   GET /api/gallery
 * @access  Public
 */
export const getGallery = async (req, res, next) => {
  try {
    const query = { isActive: true };

    if (req.query.category && req.query.category !== 'all') {
      query.category = req.query.category;
    }

    const items = await GalleryItem.find(query)
      .sort({ sortOrder: 1, createdAt: -1 })
      .populate('uploadedBy', 'name role')
      .lean();

    return res.status(200).json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload new gym gallery image
 * @route   POST /api/admin/gallery
 * @access  Private (Admin Only)
 */
export const uploadGalleryItem = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an image file for the gym gallery',
      });
    }

    const { title, description = '', category = 'facility' } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Image title is required',
      });
    }

    // 1. Upload gallery buffer to Cloudinary
    const uploadResult = await uploadImageBuffer(req.file.buffer, {
      folder: 'knockout/gallery',
      transformation: [
        { width: 1600, height: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' },
      ],
    });

    // 2. Persist gallery item in MongoDB
    const galleryItem = await GalleryItem.create({
      title: title.trim(),
      description: description.trim(),
      category,
      imageUrl: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      width: uploadResult.width,
      height: uploadResult.height,
      format: uploadResult.format,
      bytes: uploadResult.bytes,
      uploadedBy: req.user._id,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: 'Gym gallery image uploaded successfully',
      data: galleryItem,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete gym gallery image
 * @route   DELETE /api/admin/gallery/:id
 * @access  Private (Admin Only)
 */
export const deleteGalleryItem = async (req, res, next) => {
  try {
    const item = await GalleryItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Gallery image not found',
      });
    }

    // 1. Delete asset from Cloudinary
    if (item.publicId) {
      await deleteCloudinaryAsset(item.publicId);
    }

    // 2. Delete document from MongoDB
    await GalleryItem.deleteOne({ _id: item._id });

    return res.status(200).json({
      success: true,
      message: 'Gallery image deleted successfully',
      id: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate signed Cloudinary upload parameters
 * @route   POST /api/media/signature
 * @access  Private (Authenticated users / admins)
 */
export const getSignedUploadSignature = async (req, res, next) => {
  try {
    const { folder = 'knockout/avatars' } = req.body;

    // Security check: Only admins may request non-avatar folders
    if (folder.includes('gallery') && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Only gym administrators are authorized to generate signatures for gallery uploads',
      });
    }

    const signedParams = generateSignedUploadParams({ folder });

    return res.status(200).json({
      success: true,
      data: signedParams,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Check Cloudinary configuration status
 * @route   GET /api/media/status
 * @access  Private (Admin Only)
 */
export const getCloudinaryStatus = async (req, res) => {
  const status = checkCloudinaryConfig();
  return res.status(200).json({
    success: true,
    data: status,
  });
};
