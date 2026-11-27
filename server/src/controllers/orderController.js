import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Plan from '../models/Plan.js';

/**
 * @desc    Create a new membership order
 * @route   POST /api/orders/create
 * @access  Private (Authenticated users only)
 */
export const createOrder = async (req, res, next) => {
  try {
    const { planId } = req.body;

    // 1. Validate Plan ID
    if (!planId || !mongoose.Types.ObjectId.isValid(planId)) {
      return res.status(400).json({
        success: false,
        message: 'A valid plan ID is required to create an order',
      });
    }

    // 2. Fetch plan strictly from MongoDB
    const plan = await Plan.findOne({ _id: planId, isActive: true });
    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Membership plan not found or currently unavailable',
      });
    }

    // 3. Create Order
    // Note: Amount is read directly from plan.price in DB; client-submitted amounts/IDs are ignored.
    const order = await Order.create({
      user: req.user._id,
      plan: plan._id,
      amount: plan.price,
      currency: plan.currency || 'INR',
      status: 'created',
      paymentGateway: 'razorpay',
    });

    return res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order: {
        id: order._id,
        _id: order._id,
        amount: order.amount,
        currency: order.currency,
        status: order.status,
        plan: {
          id: plan._id,
          name: plan.name,
          slug: plan.slug,
          durationMonths: plan.durationMonths,
          price: plan.price,
        },
        createdAt: order.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all orders belonging to authenticated user
 * @route   GET /api/orders/me
 * @access  Private
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const filter = { user: req.user._id };

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('plan', 'name slug price durationMonths currency')
        .select('-__v'),
      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: orders.length,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single order by ID belonging to authenticated user
 * @route   GET /api/orders/me/:orderId
 * @access  Private
 */
export const getMyOrderById = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Strict ownership check: Must match both orderId and req.user._id
    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
    })
      .populate('plan', 'name slug price durationMonths currency features')
      .select('-__v');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};
