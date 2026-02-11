const mongoose = require("mongoose");

const StudentsCornerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    pdfs: [{ type: String }], // array of PDF paths
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.StudentsCornerModel ||
  mongoose.model("StudentsCornerModel", StudentsCornerSchema);

