import express from 'express';
import {
  getMyMemberships,
  getCurrentMembership,
} from '../controllers/membershipController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All membership retrieval routes require authentication
router.use(protect);

router.get('/me', getMyMemberships);
router.get('/me/current', getCurrentMembership);

export default router;
