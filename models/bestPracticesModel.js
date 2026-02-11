const mongoose = require("mongoose");

const BestPracticesSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    pdfs: [{ type: String }], // array of PDF paths
    bannerImage: { type: String }, // banner image path
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.BestPracticesModel ||
  mongoose.model("BestPracticesModel", BestPracticesSchema);

