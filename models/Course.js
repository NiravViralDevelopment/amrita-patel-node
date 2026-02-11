const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Add unique index on name field (case-sensitive)
// Note: Case-insensitive duplicate checking is handled in the controller
courseSchema.index({ name: 1 }, { unique: true });

module.exports = mongoose.model("Course", courseSchema);
