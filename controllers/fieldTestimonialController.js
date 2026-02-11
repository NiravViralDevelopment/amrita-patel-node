const FieldTestimonial = require("../models/fieldTestimonialModel");
const fs = require("fs");
const path = require("path");

// CREATE
const createFieldTestimonial = async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ status: false, message: "Request body is required" });
    }
    const { title, description, shortDescription, designation, image_title, videos, subTestimonials, isActive } = req.body;
    if (!title) {
      return res.status(400).json({ status: false, message: "Title is required" });
    }
    let videosArr = [];
    if (videos) {
      try {
        videosArr = JSON.parse(videos);
      } catch {
        videosArr = Array.isArray(videos) ? videos : [];
      }
    }

    let subTestimonialsArr = [];
    if (subTestimonials) {
      try {
        const parsed = JSON.parse(subTestimonials);
        subTestimonialsArr = Array.isArray(parsed) ? parsed : [];
      } catch {
        subTestimonialsArr = [];
      }
    }

    // Handle image upload
    let imagePath = null;
    if (req.file) {
      imagePath = `/uploads/field-testimonials/${req.file.filename}`;
    }

    const data = await FieldTestimonial.create({
      title,
      description: description || "",
      shortDescription: shortDescription || "",
      designation: designation || "",
      image_title: image_title || "",
      image: imagePath,
      videos: videosArr,
      subTestimonials: subTestimonialsArr,
      isActive: isActive !== undefined ? (isActive === 'true' || isActive === true) : true,
    });
    res.status(201).json({ status: true, message: "Field testimonial created", data });
  } catch (err) {
    res.status(500).json({ status: false, message: "Error creating testimonial", error: err.message });
  }
};

// LIST
const getFieldTestimonials = async (_req, res) => {
  try {
    const list = await FieldTestimonial.find().sort({ createdAt: -1 });
    res.json({ status: true, message: "Field testimonials fetched", data: list });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// GET BY ID
const getFieldTestimonialById = async (req, res) => {
  try {
    const data = await FieldTestimonial.findById(req.params.id);
    if (!data) return res.status(404).json({ status: false, message: "Field testimonial not found" });
    res.json({ status: true, message: "Field testimonial fetched", data });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// UPDATE
const updateFieldTestimonial = async (req, res) => {
  try {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ status: false, message: "Request body is required" });
    }
    const { title, description, shortDescription, designation, image_title, videos, subTestimonials, existingImage, isActive } = req.body;
    const existing = await FieldTestimonial.findById(req.params.id);
    if (!existing) return res.status(404).json({ status: false, message: "Field testimonial not found" });

    let videosArr = existing.videos || [];
    if (videos) {
      try {
        videosArr = JSON.parse(videos);
      } catch {
        videosArr = Array.isArray(videos) ? videos : existing.videos || [];
      }
    }

    let subTestimonialsArr = existing.subTestimonials || [];
    if (subTestimonials) {
      try {
        const parsed = JSON.parse(subTestimonials);
        subTestimonialsArr = Array.isArray(parsed) ? parsed : existing.subTestimonials || [];
      } catch {
        subTestimonialsArr = existing.subTestimonials || [];
      }
    }

    // Handle image upload/replacement
    let imagePath = existing.image || null;
    
    // If a new image is uploaded, delete the old one and use the new one
    if (req.file) {
      // Delete old image if it exists
      if (existing.image) {
        const oldImagePath = path.join(__dirname, "..", existing.image);
        if (fs.existsSync(oldImagePath)) {
          try {
            fs.unlinkSync(oldImagePath);
          } catch (err) {
            console.error("Error deleting old image:", err);
          }
        }
      }
      imagePath = `/uploads/field-testimonials/${req.file.filename}`;
    } else if (existingImage) {
      // Keep existing image if no new one is uploaded
      imagePath = existingImage;
    } else {
      // If no new image and no existing image specified, remove the image
      if (existing.image) {
        const oldImagePath = path.join(__dirname, "..", existing.image);
        if (fs.existsSync(oldImagePath)) {
          try {
            fs.unlinkSync(oldImagePath);
          } catch (err) {
            console.error("Error deleting old image:", err);
          }
        }
      }
      imagePath = null;
    }

    // Build update object (similar to Announcement controller pattern)
    const update = {
      description: description !== undefined ? description : existing.description,
      shortDescription: shortDescription !== undefined ? shortDescription : existing.shortDescription,
      designation: designation !== undefined ? designation : existing.designation,
      image_title: image_title !== undefined ? image_title : existing.image_title,
      image: imagePath,
      videos: videosArr,
      subTestimonials: subTestimonialsArr,
    };

    // Only update title if provided
    if (title) {
      update.title = title;
    }

    // Handle isActive checkbox (convert string to boolean) - same as Announcement
    if (isActive !== undefined) {
      update.isActive = isActive === 'true' || isActive === true;
    }

    const updated = await FieldTestimonial.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true }
    );

    res.json({ status: true, message: "Field testimonial updated", data: updated });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// DELETE
const deleteFieldTestimonial = async (req, res) => {
  try {
    const existing = await FieldTestimonial.findById(req.params.id);
    if (!existing) return res.status(404).json({ status: false, message: "Field testimonial not found" });

    // Delete associated image file
    if (existing.image) {
      const imagePath = path.join(__dirname, "..", existing.image);
      if (fs.existsSync(imagePath)) {
        try {
          fs.unlinkSync(imagePath);
        } catch (err) {
          console.error("Error deleting image file:", err);
        }
      }
    }

    const deleted = await FieldTestimonial.findByIdAndDelete(req.params.id);
    res.json({ status: true, message: "Field testimonial deleted", data: deleted });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

module.exports = {
  createFieldTestimonial,
  getFieldTestimonials,
  getFieldTestimonialById,
  updateFieldTestimonial,
  deleteFieldTestimonial,
};

