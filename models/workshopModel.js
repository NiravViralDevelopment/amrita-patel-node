const mongoose = require("mongoose");

// gallery item schema (title + description + single image path)
const GalleryItemSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    images: String      // <-- SINGLE image path string
  },
  { _id: false }
);

const WorkshopSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    eventDate: { type: Date, required: true },
    eventType: String,
    leadSpeaker: String,
    coFacilitator: String,
    venue: String,

    // gallery list
    gallery: [GalleryItemSchema],

    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

// Remaining days virtual
WorkshopSchema.virtual("remainingDays").get(function () {
  if (!this.eventDate) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const event = new Date(this.eventDate);
  event.setHours(0, 0, 0, 0);

  const diff = (event - today) / (1000 * 60 * 60 * 24);

  if (diff > 0) return Math.ceil(diff) + " Days Remaining";
  if (diff === 0) return "Event Today";
  return "Event Completed";
});

WorkshopSchema.set("toJSON", { virtuals: true });
WorkshopSchema.set("toObject", { virtuals: true });

module.exports =
  mongoose.models.WorkshopModel ||
  mongoose.model("WorkshopModel", WorkshopSchema);
