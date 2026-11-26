import Membership from '../models/Membership.js';

/**
 * Lazy update helper to mark any memberships that have passed their endDate as 'expired'.
 * @param {string|mongoose.Types.ObjectId} userId
 */
async function updateExpiredMemberships(userId) {
  const now = new Date();
  await Membership.updateMany(
    {
      user: userId,
      status: 'active',
      endDate: { $lte: now },
    },
    { $set: { status: 'expired' } }
  );

  // Activate any pending queued memberships whose startDate has now arrived
  await Membership.updateMany(
    {
      user: userId,
      status: 'pending',
      startDate: { $lte: now },
      endDate: { $gt: now },
    },
    { $set: { status: 'active' } }
  );
}

/**
 * @desc    Get all memberships for the authenticated user
 * @route   GET /api/memberships/me
 * @access  Private
 */
export const getMyMemberships = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Maintain consistent lifecycle states before returning
    await updateExpiredMemberships(userId);

    const memberships = await Membership.find({ user: userId })
      .sort({ createdAt: -1 })
      .populate('plan', 'name slug price durationMonths currency features')
      .select('-__v');

    return res.status(200).json({
      success: true,
      count: memberships.length,
      data: memberships,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get currently active membership for the authenticated user
 * @route   GET /api/memberships/me/current
 * @access  Private
 */
export const getCurrentMembership = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    await updateExpiredMemberships(userId);

    const currentMembership = await Membership.findOne({
      user: userId,
      status: 'active',
      startDate: { $lte: now },
      endDate: { $gt: now },
    })
      .populate('plan', 'name slug price durationMonths currency features')
      .select('-__v');

    if (!currentMembership) {
      return res.status(200).json({
        success: true,
        hasActiveMembership: false,
        data: null,
        message: 'No active membership found',
      });
    }

    return res.status(200).json({
      success: true,
      hasActiveMembership: true,
      data: currentMembership,
    });
  } catch (error) {
    next(error);
  }
};
