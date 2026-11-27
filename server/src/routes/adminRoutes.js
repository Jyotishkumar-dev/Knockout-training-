import express from 'express';
import {
  getAdminOverview,
  getAdminUsers,
  getAdminUserDetails,
  updateUserStatus,
  getAdminPlans,
  createPlan,
  updatePlan,
  getAdminOrders,
  getAdminOrderDetails,
  getAdminMemberships,
  updateMembershipStatus,
  getAdminAnalytics,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

// Enforce authentication AND admin role on every single admin endpoint
router.use(protect);
router.use(adminOnly);

// Overview Metrics & Analytics
router.get('/overview', getAdminOverview);
router.get('/analytics', getAdminAnalytics);

// User Management
router.get('/users', getAdminUsers);
router.get('/users/:id', getAdminUserDetails);
router.put('/users/:id/status', updateUserStatus);

// Membership Plan Management
router.get('/plans', getAdminPlans);
router.post('/plans', createPlan);
router.put('/plans/:id', updatePlan);

// Order Management
router.get('/orders', getAdminOrders);
router.get('/orders/:id', getAdminOrderDetails);

// Membership Management
router.get('/memberships', getAdminMemberships);
router.put('/memberships/:id/status', updateMembershipStatus);

export default router;
