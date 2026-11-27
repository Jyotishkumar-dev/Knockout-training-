import express from 'express';
import {
  getEmailNotifications,
  getEmailStats,
  retryEmailNotification,
  triggerExpiryScan,
  getEmailProviderDiagnostics,
  testEmailProviderConnection,
} from '../controllers/emailController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Enforce authentication AND admin role on all email admin endpoints
router.use(protect);
router.use(adminOnly);

router.get('/', getEmailNotifications);
router.get('/stats', getEmailStats);
router.get('/provider', getEmailProviderDiagnostics);
router.post('/provider/test-connection', testEmailProviderConnection);
router.post('/:id/retry', retryEmailNotification);
router.post('/scan-expiries', triggerExpiryScan);

export default router;
