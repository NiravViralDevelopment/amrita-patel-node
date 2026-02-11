const mongoose = require("mongoose");

const SeminarsWorkshopsSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    date: { type: String },
    venue: { type: String },
    images: [{ type: String }], // array of image paths
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.SeminarsWorkshopsModel ||
  mongoose.model("SeminarsWorkshopsModel", SeminarsWorkshopsSchema);

