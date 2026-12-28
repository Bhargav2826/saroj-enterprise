const mongoose = require('mongoose');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const { generateUniqueSlug } = require('../utils/slugify');
const { uploadImageBuffer, deleteMultipleImages } = require('../services/cloudinaryService');
const { broadcastProductChange } = require('../utils/productEvents');

const parseJsonField = (value, fallback = []) => {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== 'string') return fallback;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const parseBoolean = (value, fallback = false) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    if (value.toLowerCase() === 'true') return true;
    if (value.toLowerCase() === 'false') return false;
  }
  return fallback;
};

const sanitizeSpecifications = (specs) =>
  parseJsonField(specs, [])
    .filter((item) => item && item.label && item.value)
    .map((item) => ({
      label: String(item.label).trim(),
      value: String(item.value).trim(),
    }));

const sanitizeFeatures = (features) =>
  parseJsonField(features, [])
    .map((item) => String(item).trim())
    .filter(Boolean);

/**
 * @desc    Get products with search, category filter, and pagination
 * @route   GET /api/products
 * @access  Public (active only) / Admin (all or filtered)
 */
const getProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const skip = (page - 1) * limit;

  const filter = {};

  if (!req.admin) {
    filter.isActive = true;
  } else if (req.query.status === 'active') {
    filter.isActive = true;
  } else if (req.query.status === 'inactive') {
    filter.isActive = false;
  }

  if (req.query.featured === 'true') {
    filter.isFeatured = true;
  } else if (req.query.featured === 'false' && req.admin) {
    filter.isFeatured = false;
  }

  if (req.query.category && req.query.category !== 'All') {
    filter.category = req.query.category.trim();
  }

  if (req.query.search && req.query.search.trim()) {
    const regex = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { shortDescription: regex }, { category: regex }];
  }

  const [products, total, categories] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
    Product.distinct('category', req.admin ? {} : { isActive: true }),
  ]);

  res.set('Cache-Control', 'no-store');
  res.status(200).json({
    success: true,
    products,
    categories: categories.filter(Boolean).sort(),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

/**
 * @desc    Get featured & active products for homepage
 * @route   GET /api/products/featured
 * @access  Public
 */
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const limit = Math.min(12, Math.max(1, parseInt(req.query.limit, 10) || 6));

  const products = await Product.find({
    isActive: true,
    isFeatured: true,
  })
    .sort({ createdAt: -1 })
    .limit(limit);

  res.set('Cache-Control', 'no-store');
  res.status(200).json({
    success: true,
    products,
  });
});

/**
 * @desc    Get single product by slug (or ObjectId for admin)
 * @route   GET /api/products/:slug
 * @access  Public (active only) / Admin
 */
const getProductBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  let product = await Product.findOne({ slug: slug.toLowerCase() });

  if (!product && req.admin && mongoose.Types.ObjectId.isValid(slug)) {
    product = await Product.findById(slug);
  }

  if (!product || (!req.admin && !product.isActive)) {
    res.status(404);
    throw new Error('Product not found.');
  }

  const relatedProducts = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    isActive: true,
  })
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(3);

  res.set('Cache-Control', 'no-store');
  res.status(200).json({
    success: true,
    product,
    relatedProducts,
  });
});

/**
 * @desc    Create a new product with Cloudinary image upload
 * @route   POST /api/products
 * @access  Private (Admin)
 */
const createProduct = asyncHandler(async (req, res) => {
  const { name, category, shortDescription, description, specifications, features, isActive, isFeatured } = req.body;

  if (!name || !category || !shortDescription || !description) {
    res.status(400);
    throw new Error('Name, category, short description, and full description are required.');
  }

  const mainFiles = req.files?.mainImage || [];
  const additionalFiles = req.files?.additionalImages || [];
  const allFiles = [...mainFiles, ...additionalFiles];

  if (allFiles.length === 0) {
    res.status(400);
    throw new Error('At least one product image (Main Image) is required.');
  }

  const uploadedImages = [];
  try {
    for (const file of allFiles) {
      const uploaded = await uploadImageBuffer(file.buffer);
      uploadedImages.push(uploaded);
    }

    const slug = await generateUniqueSlug(name);

    const product = await Product.create({
      name: name.trim(),
      slug,
      category: category.trim(),
      shortDescription: shortDescription.trim(),
      description: description.trim(),
      images: uploadedImages,
      specifications: sanitizeSpecifications(specifications),
      features: sanitizeFeatures(features),
      isActive: parseBoolean(isActive, true),
      isFeatured: parseBoolean(isFeatured, false),
    });

    broadcastProductChange('created', product._id);

    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product,
    });
  } catch (error) {
    if (uploadedImages.length > 0) {
      await deleteMultipleImages(uploadedImages.map((img) => img.publicId));
    }
    throw error;
  }
});

/**
 * @desc    Update an existing product
 * @route   PUT /api/products/:id
 * @access  Private (Admin)
 */
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  const {
    name,
    category,
    shortDescription,
    description,
    specifications,
    features,
    isActive,
    isFeatured,
    existingImages,
  } = req.body;

  const retainedImages = existingImages !== undefined
    ? parseJsonField(existingImages, []).filter((img) => img && img.url && img.publicId)
    : product.images;

  const mainFiles = req.files?.mainImage || [];
  const additionalFiles = req.files?.additionalImages || [];

  const newlyUploaded = [];
  try {
    let finalImages = [...retainedImages];

    if (mainFiles.length > 0) {
      const uploadedMain = await uploadImageBuffer(mainFiles[0].buffer);
      newlyUploaded.push(uploadedMain);
      // Put new main image at index 0
      finalImages = [uploadedMain, ...finalImages];
    }

    for (const file of additionalFiles) {
      const uploaded = await uploadImageBuffer(file.buffer);
      newlyUploaded.push(uploaded);
      finalImages.push(uploaded);
    }

    if (finalImages.length === 0) {
      res.status(400);
      throw new Error('Product must have at least one image.');
    }

    const retainedPublicIds = new Set(finalImages.map((img) => img.publicId));
    const removedPublicIds = product.images
      .filter((img) => !retainedPublicIds.has(img.publicId))
      .map((img) => img.publicId);

    if (name && name.trim() !== product.name) {
      product.slug = await generateUniqueSlug(name, product._id);
      product.name = name.trim();
    }

    if (category !== undefined) product.category = category.trim();
    if (shortDescription !== undefined) product.shortDescription = shortDescription.trim();
    if (description !== undefined) product.description = description.trim();
    if (specifications !== undefined) product.specifications = sanitizeSpecifications(specifications);
    if (features !== undefined) product.features = sanitizeFeatures(features);
    if (isActive !== undefined) product.isActive = parseBoolean(isActive, product.isActive);
    if (isFeatured !== undefined) product.isFeatured = parseBoolean(isFeatured, product.isFeatured);
    product.images = finalImages;

    const updatedProduct = await product.save();

    if (removedPublicIds.length > 0) {
      await deleteMultipleImages(removedPublicIds);
    }

    broadcastProductChange('updated', updatedProduct._id);

    res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product: updatedProduct,
    });
  } catch (error) {
    if (newlyUploaded.length > 0) {
      await deleteMultipleImages(newlyUploaded.map((img) => img.publicId));
    }
    throw error;
  }
});

/**
 * @desc    Delete a product and remove its Cloudinary images
 * @route   DELETE /api/products/:id
 * @access  Private (Admin)
 */
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  const publicIds = (product.images || []).map((img) => img.publicId).filter(Boolean);

  await product.deleteOne();

  if (publicIds.length > 0) {
    await deleteMultipleImages(publicIds);
  }

  broadcastProductChange('deleted', req.params.id);

  res.status(200).json({
    success: true,
    message: 'Product and associated images deleted successfully.',
  });
});

module.exports = {
  getProducts,
  getFeaturedProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
};
