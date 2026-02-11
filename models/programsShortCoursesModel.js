const mongoose = require("mongoose");

const ProgramsShortCoursesSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    description_2: { type: String },
    images: [{ type: String }], // array of image paths
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.ProgramsShortCoursesModel ||
  mongoose.model("ProgramsShortCoursesModel", ProgramsShortCoursesSchema);

