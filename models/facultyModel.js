const mongoose = require("mongoose");

const FacultySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    designation: { type: String },
    department: { type: String },
    email: { type: String },
    phone: { type: String },
    bio: { type: String },
    description: { type: String },
    image: { type: String },
    bannerImage: { type: String },
    specialization: { type: String },
  },
  { timestamps: true }
);

// Add unique index on name field (case-sensitive)
// Note: Case-insensitive duplicate checking is handled in the controller
FacultySchema.index({ name: 1 }, { unique: true });

module.exports =
  mongoose.models.FacultyModel ||
  mongoose.model("FacultyModel", FacultySchema);

