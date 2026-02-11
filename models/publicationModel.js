const mongoose = require("mongoose");

const PublicationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },

    pdfs: [{ type: String }], // uploaded pdf files

    status: {
      type: Boolean,
      default: true, // active by default
    },
  },
  { timestamps: true }
);

PublicationSchema.index({ title: 1 }, { unique: true });

module.exports =
  mongoose.models.PublicationModel ||
  mongoose.model("PublicationModel", PublicationSchema);
