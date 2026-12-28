const Product = require('../models/Product');

const createBaseSlug = (text = '') =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

const generateUniqueSlug = async (name, excludeId = null) => {
  const baseSlug = createBaseSlug(name) || `product-${Date.now()}`;
  let slug = baseSlug;
  let counter = 2;

  while (true) {
    const query = { slug };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await Product.findOne(query).select('_id').lean();
    if (!existing) {
      return slug;
    }
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }
};

module.exports = {
  createBaseSlug,
  generateUniqueSlug,
};
