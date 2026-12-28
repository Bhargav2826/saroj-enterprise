const Product = require('../models/Product');
const Inquiry = require('../models/Inquiry');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Get admin dashboard statistics and recent items
 * @route   GET /api/dashboard/stats
 * @access  Private (Admin)
 */
const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalProducts,
    activeProducts,
    featuredProducts,
    totalInquiries,
    newInquiries,
    recentProducts,
    recentInquiries,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Product.countDocuments({ isFeatured: true, isActive: true }),
    Inquiry.countDocuments(),
    Inquiry.countDocuments({ status: 'New' }),
    Product.find().sort({ createdAt: -1 }).limit(5).select('name category isActive isFeatured images createdAt slug'),
    Inquiry.find().sort({ createdAt: -1 }).limit(5).select('customerName email phone productName status source createdAt'),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalProducts,
      activeProducts,
      featuredProducts,
      totalInquiries,
      newInquiries,
    },
    recentProducts,
    recentInquiries,
  });
});

module.exports = {
  getDashboardStats,
};
