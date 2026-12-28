const mongoose = require('mongoose');
const Inquiry = require('../models/Inquiry');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Submit a new customer inquiry (product or contact)
 * @route   POST /api/inquiries
 * @access  Public
 */
const createInquiry = asyncHandler(async (req, res) => {
  const { customerName, email, phone, company, message, productId, source } = req.body;

  if (!customerName || !email || !phone || !message) {
    res.status(400);
    throw new Error('Customer name, email, phone number, and message are required.');
  }

  let productRef = null;
  let productName = '';

  if (productId && mongoose.Types.ObjectId.isValid(productId)) {
    const product = await Product.findById(productId).select('name');
    if (product) {
      productRef = product._id;
      productName = product.name;
    }
  }

  const inquiry = await Inquiry.create({
    customerName: customerName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    company: company ? company.trim() : '',
    message: message.trim(),
    product: productRef,
    productName,
    source: ['product', 'contact', 'quote'].includes(source) ? source : productRef ? 'product' : 'contact',
  });

  res.status(201).json({
    success: true,
    message: 'Thank you! Your inquiry has been received. Our team will contact you shortly.',
    inquiry,
  });
});

/**
 * @desc    Get all customer inquiries with filtering & pagination
 * @route   GET /api/inquiries
 * @access  Private (Admin)
 */
const getInquiries = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const filter = {};

  if (req.query.status && ['New', 'Contacted', 'Completed'].includes(req.query.status)) {
    filter.status = req.query.status;
  }

  if (req.query.search && req.query.search.trim()) {
    const regex = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { customerName: regex },
      { email: regex },
      { phone: regex },
      { productName: regex },
      { message: regex },
    ];
  }

  const [inquiries, total] = await Promise.all([
    Inquiry.find(filter)
      .populate('product', 'name slug category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Inquiry.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    inquiries,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

/**
 * @desc    Get single inquiry by ID
 * @route   GET /api/inquiries/:id
 * @access  Private (Admin)
 */
const getInquiryById = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findById(req.params.id).populate('product', 'name slug category');

  if (!inquiry) {
    res.status(404);
    throw new Error('Inquiry not found.');
  }

  res.status(200).json({
    success: true,
    inquiry,
  });
});

/**
 * @desc    Update inquiry status
 * @route   PUT /api/inquiries/:id
 * @access  Private (Admin)
 */
const updateInquiryStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!['New', 'Contacted', 'Completed'].includes(status)) {
    res.status(400);
    throw new Error('Invalid status. Must be New, Contacted, or Completed.');
  }

  const inquiry = await Inquiry.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  ).populate('product', 'name slug category');

  if (!inquiry) {
    res.status(404);
    throw new Error('Inquiry not found.');
  }

  res.status(200).json({
    success: true,
    message: `Inquiry status updated to ${status}.`,
    inquiry,
  });
});

/**
 * @desc    Delete an inquiry
 * @route   DELETE /api/inquiries/:id
 * @access  Private (Admin)
 */
const deleteInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findById(req.params.id);

  if (!inquiry) {
    res.status(404);
    throw new Error('Inquiry not found.');
  }

  await inquiry.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Inquiry deleted successfully.',
  });
});

module.exports = {
  createInquiry,
  getInquiries,
  getInquiryById,
  updateInquiryStatus,
  deleteInquiry,
};
