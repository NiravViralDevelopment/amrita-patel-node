const mongoose = require("mongoose");

const faqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },

    answer: {
      type: String,
      required: true,
    },

    status: {
      type: Boolean,
      default: true, // ✅ Active by default
      index: true,   // optional: improves filtering
    },

    sort_order: {
      type: Number,
      default: 0,    // ✅ Default sorting
      index: true,   // optional: improves sorting
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("FAQ", faqSchema);
