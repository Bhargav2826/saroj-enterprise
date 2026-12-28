const cloudinary = require('../config/cloudinary');

/**
 * Upload an in-memory file buffer to Cloudinary.
 * @param {Buffer} buffer
 * @param {string} folder
 * @returns {Promise<{url: string, publicId: string}>}
 */
const uploadImageBuffer = (buffer, folder = 'saroj-enterprise/products') => {
  return new Promise((resolve, reject) => {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return reject(new Error('Cloudinary credentials are not configured in environment variables'));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) {
          if (error.http_code && !error.statusCode) {
            error.statusCode = error.http_code;
          }
          return reject(error);
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    uploadStream.end(buffer);
  });
};

/**
 * Delete a single image from Cloudinary by publicId.
 * @param {string} publicId
 */
const deleteImage = async (publicId) => {
  if (!publicId) return null;
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error(`Failed to delete Cloudinary image (${publicId}):`, error.message);
    return null;
  }
};

/**
 * Delete multiple images from Cloudinary.
 * @param {string[]} publicIds
 */
const deleteMultipleImages = async (publicIds = []) => {
  const validIds = publicIds.filter(Boolean);
  if (validIds.length === 0) return [];
  return Promise.all(validIds.map((id) => deleteImage(id)));
};

module.exports = {
  uploadImageBuffer,
  deleteImage,
  deleteMultipleImages,
};
