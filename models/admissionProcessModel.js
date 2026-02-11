const mongoose = require("mongoose");

const AdmissionProcessSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    images: [{ type: String }], // array of image paths
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.AdmissionProcessModel ||
  mongoose.model("AdmissionProcessModel", AdmissionProcessSchema);

