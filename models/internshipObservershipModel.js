const mongoose = require("mongoose");

const InternshipObservershipSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    description_1: { type: String },
    description_2: { type: String },
    banner_image: { type: String },
    pdfs: [{ type: String }], // array of PDF paths
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.InternshipObservershipModel ||
  mongoose.model("InternshipObservershipModel", InternshipObservershipSchema);

