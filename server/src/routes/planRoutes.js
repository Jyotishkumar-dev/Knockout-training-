import express from 'express';
import { getActivePlans } from '../controllers/planController.js';

const router = express.Router();

// GET /api/plans - Public route to retrieve all active plans
router.get('/', getActivePlans);

export default router;
