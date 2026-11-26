import Plan from '../models/Plan.js';

/**
 * @desc    Get all active membership plans
 * @route   GET /api/plans
 * @access  Public
 */
export const getActivePlans = async (req, res, next) => {
  try {
    const plans = await Plan.find({ isActive: true })
      .sort({ durationMonths: 1 })
      .select('-__v');

    res.status(200).json({
      success: true,
      count: plans.length,
      data: plans,
    });
  } catch (error) {
    next(error);
  }
};
