import mongoose from 'mongoose';
import User from '../models/User.js';
import Plan from '../models/Plan.js';
import Order from '../models/Order.js';
import Membership from '../models/Membership.js';

/**
 * @desc    Get live administrative overview metrics
 * @route   GET /api/admin/overview
 * @access  Private (Admin only)
 */
export const getAdminOverview = async (req, res, next) => {
  try {
    const [
      totalUsers,
      activeMemberships,
      expiredMemberships,
      totalOrders,
      paidOrders,
      pendingOrders,
      failedOrders,
      revenueResult,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Membership.countDocuments({ status: 'active' }),
      Membership.countDocuments({ status: 'expired' }),
      Order.countDocuments(),
      Order.countDocuments({ status: 'paid' }),
      Order.countDocuments({ status: 'created' }),
      Order.countDocuments({ status: 'failed' }),
      Order.aggregate([
        { $match: { status: 'paid' } },
        { $group: { _id: null, totalRevenue: { $sum: '$amount' } } },
      ]),
    ]);

    const confirmedRevenue =
      revenueResult.length > 0 && revenueResult[0].totalRevenue
        ? revenueResult[0].totalRevenue
        : 0;

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        activeMemberships,
        expiredMemberships,
        totalOrders,
        paidOrders,
        pendingOrders,
        failedOrders,
        confirmedRevenue,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get paginated users with optional search and status filtering
 * @route   GET /api/admin/users
 * @access  Private (Admin only)
 */
export const getAdminUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 15));
    const skip = (page - 1) * limit;

    const query = {};

    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search.trim(), 'i');
      query.$or = [{ name: searchRegex }, { email: searchRegex }, { phone: searchRegex }];
    }

    if (req.query.status === 'active') {
      query.isActive = true;
    } else if (req.query.status === 'suspended') {
      query.isActive = false;
    }

    if (req.query.role && ['user', 'admin'].includes(req.query.role)) {
      query.role = req.query.role;
    }

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).select('-__v'),
      User.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      count: users.length,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed user information including active memberships and order history
 * @route   GET /api/admin/users/:id
 * @access  Private (Admin only)
 */
export const getAdminUserDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const user = await User.findById(id).select('-__v');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const [memberships, orders] = await Promise.all([
      Membership.find({ user: id })
        .populate('plan', 'name slug price durationMonths')
        .sort({ createdAt: -1 }),
      Order.find({ user: id })
        .populate('plan', 'name price')
        .sort({ createdAt: -1 }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        user,
        memberships,
        orders,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle or update user activation status (activate/deactivate account)
 * @route   PUT /api/admin/users/:id/status
 * @access  Private (Admin only)
 */
export const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isActive must be a boolean' });
    }

    // Safety: Admin cannot deactivate their own account
    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Security protection: You cannot deactivate your own administrative account',
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = isActive;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User account ${isActive ? 'activated' : 'suspended'} successfully`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all membership plans including inactive ones
 * @route   GET /api/admin/plans
 * @access  Private (Admin only)
 */
export const getAdminPlans = async (req, res, next) => {
  try {
    const plans = await Plan.find().sort({ price: 1 }).select('-__v');
    return res.status(200).json({
      success: true,
      count: plans.length,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new membership plan
 * @route   POST /api/admin/plans
 * @access  Private (Admin only)
 */
export const createPlan = async (req, res, next) => {
  try {
    const { name, slug, description, price, durationMonths, features, isActive, currency } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Plan name is required' });
    }

    const planSlug = slug ? slug.trim().toLowerCase() : name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const existing = await Plan.findOne({ slug: planSlug });
    if (existing) {
      return res.status(409).json({ success: false, message: `Plan with slug "${planSlug}" already exists` });
    }

    const priceNum = parseInt(price, 10);
    const durationNum = parseInt(durationMonths, 10);

    if (isNaN(priceNum) || priceNum < 0) {
      return res.status(400).json({ success: false, message: 'Price must be a non-negative integer' });
    }

    if (isNaN(durationNum) || durationNum < 1) {
      return res.status(400).json({ success: false, message: 'Duration must be at least 1 calendar month' });
    }

    const plan = await Plan.create({
      name: name.trim(),
      slug: planSlug,
      description: description ? description.trim() : '',
      price: priceNum,
      durationMonths: durationNum,
      features: Array.isArray(features) ? features.filter(Boolean) : [],
      isActive: typeof isActive === 'boolean' ? isActive : true,
      currency: currency || 'INR',
    });

    return res.status(201).json({
      success: true,
      message: 'Membership plan created successfully',
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing membership plan
 * @route   PUT /api/admin/plans/:id
 * @access  Private (Admin only)
 */
export const updatePlan = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid plan ID' });
    }

    const plan = await Plan.findById(id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found' });
    }

    const { name, description, price, durationMonths, features, isActive } = req.body;

    if (name) plan.name = name.trim();
    if (description !== undefined) plan.description = description.trim();
    if (price !== undefined) {
      const priceNum = parseInt(price, 10);
      if (isNaN(priceNum) || priceNum < 0) {
        return res.status(400).json({ success: false, message: 'Price must be a non-negative integer' });
      }
      plan.price = priceNum;
    }
    if (durationMonths !== undefined) {
      const durationNum = parseInt(durationMonths, 10);
      if (isNaN(durationNum) || durationNum < 1) {
        return res.status(400).json({ success: false, message: 'Duration must be at least 1 calendar month' });
      }
      plan.durationMonths = durationNum;
    }
    if (Array.isArray(features)) {
      plan.features = features.filter(Boolean);
    }
    if (typeof isActive === 'boolean') {
      plan.isActive = isActive;
    }

    await plan.save();

    return res.status(200).json({
      success: true,
      message: 'Plan updated successfully',
      data: plan,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all orders with filtering and search
 * @route   GET /api/admin/orders
 * @access  Private (Admin only)
 */
export const getAdminOrders = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 15));
    const skip = (page - 1) * limit;

    const query = {};

    if (req.query.status && ['created', 'paid', 'failed', 'refunded'].includes(req.query.status)) {
      query.status = req.query.status;
    }

    if (req.query.search) {
      const searchTerm = req.query.search.trim();
      if (mongoose.Types.ObjectId.isValid(searchTerm)) {
        query._id = searchTerm;
      } else {
        query.$or = [
          { razorpayOrderId: new RegExp(searchTerm, 'i') },
          { razorpayPaymentId: new RegExp(searchTerm, 'i') },
        ];
      }
    }

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('user', 'name email phone')
        .populate('plan', 'name price durationMonths')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v'),
      Order.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      count: orders.length,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed order information
 * @route   GET /api/admin/orders/:id
 * @access  Private (Admin only)
 */
export const getAdminOrderDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID' });
    }

    const order = await Order.findById(id)
      .populate('user', 'name email phone role isActive createdAt')
      .populate('plan', 'name slug price durationMonths features');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const membership = await Membership.findOne({ order: order._id });

    return res.status(200).json({
      success: true,
      data: {
        order,
        membership,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all memberships with status filtering and pagination
 * @route   GET /api/admin/memberships
 * @access  Private (Admin only)
 */
export const getAdminMemberships = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 15));
    const skip = (page - 1) * limit;

    const query = {};

    if (req.query.status && ['active', 'expired', 'pending', 'cancelled'].includes(req.query.status)) {
      query.status = req.query.status;
    }

    const [memberships, total] = await Promise.all([
      Membership.find(query)
        .populate('user', 'name email phone')
        .populate('plan', 'name price durationMonths')
        .populate('order', 'amount status razorpayPaymentId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v'),
      Membership.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      count: memberships.length,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      data: memberships,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a membership status with administrative validation
 * @route   PUT /api/admin/memberships/:id/status
 * @access  Private (Admin only)
 */
export const updateMembershipStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid membership ID' });
    }

    if (!['active', 'expired', 'pending', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be active, expired, pending, or cancelled',
      });
    }

    const membership = await Membership.findById(id);
    if (!membership) {
      return res.status(404).json({ success: false, message: 'Membership not found' });
    }

    membership.status = status;
    await membership.save();

    return res.status(200).json({
      success: true,
      message: `Membership status updated to "${status}"`,
      data: membership,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get MongoDB-backed real analytics and aggregation trends
 * @route   GET /api/admin/analytics
 * @access  Private (Admin only)
 */
export const getAdminAnalytics = async (req, res, next) => {
  try {
    // 1. Revenue trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const revenueTrend = await Order.aggregate([
      {
        $match: {
          status: 'paid',
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          totalRevenue: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // 2. Active memberships distribution by plan
    const planDistribution = await Membership.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: '$plan',
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'plans',
          localField: '_id',
          foreignField: '_id',
          as: 'planDetails',
        },
      },
      { $unwind: '$planDetails' },
      {
        $project: {
          _id: 1,
          name: '$planDetails.name',
          count: 1,
        },
      },
    ]);

    // 3. User registrations trend (last 6 months)
    const registrationTrend = await User.aggregate([
      {
        $match: {
          role: 'user',
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // 4. Order status breakdown
    const orderStatusBreakdown = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      data: {
        revenueTrend,
        planDistribution,
        registrationTrend,
        orderStatusBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
};
