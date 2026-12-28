import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Upload, Plus, Trash2, Save, Image as ImageIcon } from 'lucide-react';
import { createProduct, fetchProductBySlug, updateProduct } from '../services/productService';
import { COMPANY_CONFIG } from '../utils/companyConfig';
import { usePageMeta } from '../hooks/usePageMeta';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  usePageMeta(
    isEditMode ? 'Edit Product' : 'Add Product',
    'Create or update generator product details and Cloudinary images.'
  );

  const [loadingProduct, setLoadingProduct] = useState(isEditMode);
  const [name, setName] = useState('');
  const [category, setCategory] = useState(COMPANY_CONFIG.categories[0]);
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  const [specifications, setSpecifications] = useState([
    { label: 'Power Output (kVA)', value: '' },
    { label: 'Phase', value: 'Three Phase' },
  ]);
  const [features, setFeatures] = useState(['CPCB IV+ Compliant Engine']);

  // Existing Cloudinary images (for edit mode)
  const [existingImages, setExistingImages] = useState([]);

  // New file uploads
  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState('');
  const [additionalFiles, setAdditionalFiles] = useState([]);
  const [additionalPreviews, setAdditionalPreviews] = useState([]);

  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (!isEditMode) return;
    const loadExisting = async () => {
      try {
        setLoadingProduct(true);
        const res = await fetchProductBySlug(id);
        const p = res.product;
        setName(p.name || '');
        setCategory(p.category || COMPANY_CONFIG.categories[0]);
        setShortDescription(p.shortDescription || '');
        setDescription(p.description || '');
        setIsActive(Boolean(p.isActive));
        setIsFeatured(Boolean(p.isFeatured));
        setSpecifications(
          p.specifications?.length ? p.specifications : [{ label: '', value: '' }]
        );
        setFeatures(p.features?.length ? p.features : ['']);
        setExistingImages(p.images || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to load product for editing.');
        navigate('/admin/products');
      } finally {
        setLoadingProduct(false);
      }
    };
    loadExisting();
  }, [id, isEditMode, navigate]);

  const validateFile = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error(`${file.name}: Only JPEG, PNG, and WebP images are allowed.`);
      return false;
    }
    if (file.size > MAX_SIZE_BYTES) {
      toast.error(`${file.name}: File size must be 5MB or less.`);
      return false;
    }
    return true;
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!validateFile(file)) {
      e.target.value = '';
      return;
    }
    setMainImageFile(file);
    setMainImagePreview(URL.createObjectURL(file));
  };

  const handleAdditionalImagesChange = (e) => {
    const files = Array.from(e.target.files || []).filter(validateFile);
    if (files.length === 0) return;
    setAdditionalFiles((prev) => [...prev, ...files].slice(0, 6));
    setAdditionalPreviews((prev) =>
      [...prev, ...files.map((f) => URL.createObjectURL(f))].slice(0, 6)
    );
    e.target.value = '';
  };

  const removeAdditionalNewFile = (index) => {
    setAdditionalFiles((prev) => prev.filter((_, i) => i !== index));
    setAdditionalPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (publicId) => {
    setExistingImages((prev) => prev.filter((img) => img.publicId !== publicId));
  };

  const handleSpecChange = (index, field, val) => {
    setSpecifications((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: val } : item))
    );
  };

  const handleFeatureChange = (index, val) => {
    setFeatures((prev) => prev.map((item, i) => (i === index ? val : item)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !category.trim() || !shortDescription.trim() || !description.trim()) {
      toast.error('Please complete all required text fields.');
      return;
    }

    const totalImagesCount =
      existingImages.length + (mainImageFile ? 1 : 0) + additionalFiles.length;

    if (!isEditMode && !mainImageFile) {
      toast.error('Please select a Product Main Image.');
      return;
    }

    if (totalImagesCount === 0) {
      toast.error('Product must have at least one image.');
      return;
    }

    const cleanSpecs = specifications.filter((s) => s.label.trim() && s.value.trim());
    const cleanFeatures = features.map((f) => f.trim()).filter(Boolean);

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('category', category.trim());
    formData.append('shortDescription', shortDescription.trim());
    formData.append('description', description.trim());
    formData.append('isActive', String(isActive));
    formData.append('isFeatured', String(isFeatured));
    formData.append('specifications', JSON.stringify(cleanSpecs));
    formData.append('features', JSON.stringify(cleanFeatures));

    if (isEditMode) {
      formData.append('existingImages', JSON.stringify(existingImages));
    }

    if (mainImageFile) {
      formData.append('mainImage', mainImageFile);
    }

    additionalFiles.forEach((file) => {
      formData.append('additionalImages', file);
    });

    try {
      setSubmitting(true);
      setUploadProgress(0);

      const onProgress = (event) => {
        if (event.total) {
          setUploadProgress(Math.round((event.loaded * 100) / event.total));
        }
      };

      if (isEditMode) {
        await updateProduct(id, formData, onProgress);
        toast.success('Product updated successfully!');
      } else {
        await createProduct(formData, onProgress);
        toast.success('Product created and uploaded to Cloudinary!');
      }

      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingProduct) {
    return (
      <div className="p-10 text-center text-sm text-slate-600">Loading product details...</div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-700 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Manage Products
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
            {isEditMode ? 'Edit Generator Product' : 'Add New Generator Product'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0A192F]">Basic Information</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Saroj 125 kVA Silent Diesel Generator"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Product Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {COMPANY_CONFIG.categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Short Description * (max 320 chars)
            </label>
            <input
              type="text"
              required
              maxLength={320}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Brief summary shown on product cards..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Full Description *
            </label>
            <textarea
              rows={5}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed engineering overview, engine/alternator highlights, and applications..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <label className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
              <div>
                <div className="text-sm font-semibold text-slate-900">Product Status</div>
                <div className="text-xs text-slate-500">Active products are visible to public</div>
              </div>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-5 h-5 accent-blue-700"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer">
              <div>
                <div className="text-sm font-semibold text-slate-900">Featured Product</div>
                <div className="text-xs text-slate-500">Show in Homepage Featured section</div>
              </div>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-5 h-5 accent-orange-600"
              />
            </label>
          </div>
        </div>

        {/* Images */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0A192F]">Product Images</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              JPEG, PNG, or WebP up to 5MB each. Uploaded securely to Cloudinary.
            </p>
          </div>

          {isEditMode && existingImages.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2">
                Current Saved Images (click × to remove)
              </div>
              <div className="flex flex-wrap gap-3">
                {existingImages.map((img, idx) => (
                  <div
                    key={img.publicId}
                    className="relative w-24 h-24 rounded-lg overflow-hidden border border-slate-200"
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute bottom-0 inset-x-0 bg-[#0A192F]/80 text-white text-[10px] text-center py-0.5">
                        Main
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeExistingImage(img.publicId)}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Main Image */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              {isEditMode ? 'Replace / Upload New Main Image (Optional)' : 'Product Main Image *'}
            </label>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-lg cursor-pointer border border-slate-300 transition-colors">
                <Upload className="w-4 h-4" />
                Choose Main Image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleMainImageChange}
                  className="hidden"
                />
              </label>

              {mainImagePreview ? (
                <div className="relative w-28 h-20 rounded-lg overflow-hidden border border-slate-300">
                  <img src={mainImagePreview} alt="Main preview" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <ImageIcon className="w-4 h-4" />
                  <span>No new main image selected</span>
                </div>
              )}
            </div>
          </div>

          {/* Additional Images */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Additional Product Images (Optional, up to 6)
            </label>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-lg cursor-pointer border border-slate-300 transition-colors">
              <Plus className="w-4 h-4" />
              Add Gallery Images
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAdditionalImagesChange}
                className="hidden"
              />
            </label>

            {additionalPreviews.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-3">
                {additionalPreviews.map((src, idx) => (
                  <div
                    key={idx}
                    className="relative w-24 h-24 rounded-lg overflow-hidden border border-slate-300"
                  >
                    <img src={src} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeAdditionalNewFile(idx)}
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white text-xs flex items-center justify-center"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Technical Specifications */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0A192F]">
              Technical Specifications
            </h2>
            <button
              type="button"
              onClick={() => setSpecifications((prev) => [...prev, { label: '', value: '' }])}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              <Plus className="w-4 h-4" />
              Add Row
            </button>
          </div>

          <div className="space-y-2.5">
            {specifications.map((spec, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <input
                  type="text"
                  value={spec.label}
                  onChange={(e) => handleSpecChange(idx, 'label', e.target.value)}
                  placeholder="Specification (e.g., Frequency)"
                  className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  type="text"
                  value={spec.value}
                  onChange={(e) => handleSpecChange(idx, 'value', e.target.value)}
                  placeholder="Value (e.g., 50 Hz)"
                  className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() =>
                    setSpecifications((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Product Features */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#0A192F]">Product Features</h2>
            <button
              type="button"
              onClick={() => setFeatures((prev) => [...prev, ''])}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
            >
              <Plus className="w-4 h-4" />
              Add Feature
            </button>
          </div>

          <div className="space-y-2.5">
            {features.map((feat, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <input
                  type="text"
                  value={feat}
                  onChange={(e) => handleFeatureChange(idx, e.target.value)}
                  placeholder="e.g., Weatherproof acoustic enclosure < 75 dBA"
                  className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setFeatures((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Upload Progress */}
        {submitting && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-blue-800 mb-1.5">
              <span>Uploading images & saving product...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 bg-blue-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-700 transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <Link
            to="/admin/products"
            className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors"
          >
            <Save className="w-4 h-4" />
            {submitting
              ? 'Saving...'
              : isEditMode
              ? 'Update Product'
              : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
