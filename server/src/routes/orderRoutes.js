import express from 'express';
import {
  createOrder,
  getMyOrders,
  getMyOrderById,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All order endpoints require authentication
router.use(protect);

router.post('/create', createOrder);
router.get('/me', getMyOrders);
router.get('/me/:orderId', getMyOrderById);

export default router;
