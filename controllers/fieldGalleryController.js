const FieldGallery = require("../models/fieldGalleryModel");

// CREATE
const createFieldGallery = async (req, res) => {
  try {
    const { title, description, year, is_home_gallery, existingImages, isActive } = req.body;
    if (!title) {
      return res.status(400).json({ status: false, message: "Title is required" });
    }

    // Check for duplicate title (case-insensitive)
    const trimmedTitle = (title || '').trim();
    const existingGallery = await FieldGallery.findOne({
      title: { $regex: new RegExp(`^${trimmedTitle}$`, 'i') }
    });

    if (existingGallery) {
      return res.status(400).json({
        status: false,
        message: "A gallery with this title already exists. Please use a different title.",
        error: "Duplicate title",
        data: null,
      });
    }

    if (!description || !description.trim()) {
      return res.status(400).json({ status: false, message: "Description is required" });
    }
    if (!year || !year.trim()) {
      return res.status(400).json({ status: false, message: "Year is required" });
    }

    let images = [];
    if (existingImages) {
      try {
        const parsed = JSON.parse(existingImages);
        images = Array.isArray(parsed) ? parsed : [];
      } catch {
        images = [];
      }
    }

    if (req.files?.images && Array.isArray(req.files.images)) {
      req.files.images.forEach((file) => {
        images.push(`/uploads/field-gallery/${file.filename}`);
      });
    }

    if (images.length === 0) {
      return res.status(400).json({ status: false, message: "At least one image is required" });
    }

    const data = await FieldGallery.create({
      title: trimmedTitle,
      description: description || "",
      year: year || "",
      is_home_gallery: is_home_gallery === "true" || is_home_gallery === true,
      images,
      isActive: isActive !== undefined ? (isActive === 'true' || isActive === true) : true,
    });

    res.status(201).json({ status: true, message: "Field gallery created", data });
  } catch (err) {
    res.status(500).json({ status: false, message: "Error creating field gallery", error: err.message });
  }
};

// LIST
const getFieldGallery = async (req, res) => {
  try {
    const { is_home_gallery } = req.query;
    const { year } = req.query;
    
    // Build query filter
    const filter = {};
    if (is_home_gallery !== undefined) {
      filter.is_home_gallery = is_home_gallery === "true" || is_home_gallery === true;
    }
    
    if(year !== undefined){
      filter.year = year;
    }
    const list = await FieldGallery.find(filter).sort({ createdAt: -1 });
    res.json({ status: true, message: "Field gallery list fetched", data: list });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// GET BY ID
const getFieldGalleryById = async (req, res) => {
  try {
    const data = await FieldGallery.findById(req.params.id);
    if (!data) return res.status(404).json({ status: false, message: "Field gallery not found" });
    res.json({ status: true, message: "Field gallery fetched successfully", data });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// UPDATE
const updateFieldGallery = async (req, res) => {
  try {
    const { title, description, year, is_home_gallery, existingImages, isActive } = req.body;
    const existing = await FieldGallery.findById(req.params.id);
    if (!existing) return res.status(404).json({ status: false, message: "Field gallery not found" });

    // Check for duplicate title if title is being updated (case-insensitive)
    if (title) {
      const trimmedTitle = (title || '').trim();
      const existingGallery = await FieldGallery.findOne({
        title: { $regex: new RegExp(`^${trimmedTitle}$`, 'i') },
        _id: { $ne: req.params.id } // Exclude current gallery from duplicate check
      });

      if (existingGallery) {
        return res.status(400).json({
          status: false,
          message: "A gallery with this title already exists. Please use a different title.",
          error: "Duplicate title",
          data: null,
        });
      }
    }

    // Validate required fields
    if (description !== undefined && (!description || !description.trim())) {
      return res.status(400).json({ status: false, message: "Description is required" });
    }
    if (year !== undefined && (!year || !year.trim())) {
      return res.status(400).json({ status: false, message: "Year is required" });
    }

    let images = existing.images || [];
    if (existingImages) {
      try {
        const parsed = JSON.parse(existingImages);
        images = Array.isArray(parsed) ? parsed : existing.images || [];
      } catch {
        images = existing.images || [];
      }
    }

    if (req.files?.images && Array.isArray(req.files.images)) {
      req.files.images.forEach((file) => {
        images.push(`/uploads/field-gallery/${file.filename}`);
      });
    }

    // Validate that at least one image exists
    if (images.length === 0) {
      return res.status(400).json({ status: false, message: "At least one image is required" });
    }

    const updated = await FieldGallery.findByIdAndUpdate(
      req.params.id,
      {
        title: title ? title.trim() : existing.title,
        description: description !== undefined ? description : existing.description,
        year: year !== undefined ? year : existing.year,
        is_home_gallery: is_home_gallery !== undefined ? (is_home_gallery === "true" || is_home_gallery === true) : existing.is_home_gallery,
        images,
        isActive: isActive !== undefined ? (isActive === 'true' || isActive === true) : existing.isActive,
      },
      { new: true }
    );

    res.json({ status: true, message: "Field gallery updated", data: updated });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// DELETE
const deleteFieldGallery = async (req, res) => {
  try {
    const deleted = await FieldGallery.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ status: false, message: "Field gallery not found" });
    res.json({ status: true, message: "Field gallery deleted", data: deleted });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

module.exports = {
  createFieldGallery,
  getFieldGallery,
  getFieldGalleryById,
  updateFieldGallery,
  deleteFieldGallery,
};

