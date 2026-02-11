const mongoose = require("mongoose");

const FieldGallerySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    year: { type: String },
    is_home_gallery: { type: Boolean, default: false },
    images: [{ type: String }], // array of image paths
    isActive: { type: Boolean, default: true }, // Active/Inactive status
  },
  { timestamps: true }
);

// Add unique index on title field (case-sensitive)
// Note: Case-insensitive duplicate checking is handled in the controller
FieldGallerySchema.index({ title: 1 }, { unique: true });

module.exports =
  mongoose.models.FieldGalleryModel ||
  mongoose.model("FieldGalleryModel", FieldGallerySchema);

