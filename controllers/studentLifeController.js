const StudentLife = require("../models/StudentLife");

const normalizeRichText = (value) => {
  if (typeof value === "string") return value;
  if (value?.target?.value) return value.target.value;
  if (value?.value) return value.value;
  if (value == null) return "";
  try {
    return JSON.stringify(value);
  } catch {
    return "";
  }
};

const createStudentLife = async (req, res) => {
  try {
    const {
      title,
      short_description,
      description,
      views,
      is_active,
      sort_order
    } = req.body;

    const normalizedDescription = normalizeRichText(description);

    if (!title) {
      return res.status(400).json({
        status: false,
        message: "Title is required",
      });
    }

    // Auto-generate slug
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9\-]/g, "");

    const existing = await StudentLife.findOne({ slug });
    if (existing) {
      return res.status(400).json({
        status: false,
        message: "A record with similar title already exists",
      });
    }

    // ✅ Handle banner image upload
    let banner = null;
    if (
      req.files?.images &&
      Array.isArray(req.files.images) &&
      req.files.images.length > 0
    ) {
      banner = `/uploads/commites-banner/${req.files.images[0].filename}`;
    }

    const data = await StudentLife.create({
      title,
      slug,
      short_description,
      description: normalizedDescription,
      banner, // ✅ stored as string
      views,
      is_active: is_active !== undefined 
        ? (is_active === true || is_active === "true" || is_active === "1") 
        : true,
      sort_order: sort_order !== undefined ? sort_order : 0,
    });

    res.status(201).json({
      status: true,
      message: "Student life created successfully",
      data,
    });

  } catch (err) {
    res.status(500).json({
      status: false,
      message: "Error creating student life",
      error: err.message,
    });
  }
};




const getStudentLife = async (req, res) => {
  try {
    const list = await StudentLife.aggregate([
      {
        $lookup: {
          from: "studentlifeimages",
          localField: "_id",
          foreignField: "student_life_id",
          as: "images"
        }
      },
      {
        $lookup: {
          from: "studentlifepdfs",
          localField: "_id",
          foreignField: "student_life_id",
          as: "pdfs"
        }
      },
      { $sort: { createdAt: -1 } }
    ]);

    res.json({
      status: true,
      message: "Student Life items fetched successfully",
      count: list.length,
      data: list
    });

  } catch (err) {
    res.status(500).json({
      status: false,
      message: "Error fetching Student Life",
      error: err.message
    });
  }
};


const bkgetStudentLife = async (req, res) => {
  try {
    const list = await StudentLife.find()
      .populate({
        path: "images",
        model: "StudentLifeImage"
      }).populate({
        path: "pdfs",
        model: "StudentLifePDF"
      })
      .sort({ createdAt: -1 });

    res.json({
      status: true,
      message: "Student Life items fetched successfully",
      count: list.length,
      data: list
    });

  } catch (err) {
    res.status(500).json({
      status: false,
      message: "Error fetching Student Life",
      error: err.message
    });
  }
};




// 👉 Get single
const getStudentLifeById = async (req, res) => {
  try {
    const data = await StudentLife.findById(req.params.id)
    .populate({
      path: "images",
      model: "StudentLifeImage"
    }) .populate({
      path: "pdfs",
      model: "StudentLifePDF"
    });

    if (!data) {
      return res.status(404).json({
        status: false,
        message: "Student Life item not found"
      });
    }

    res.json({
      status: true,
      message: "Student Life item fetched successfully",
      data
    });

  } catch (err) {
    res.status(500).json({
      status: false,
      message: "Error fetching Student Life item",
      error: err.message
    });
  }
};


// 👉 Update
const fs = require("fs");
const path = require("path");

const updateStudentLife = async (req, res) => {
  try {
    const updatedData = { ...req.body };

    // Normalize description if provided
    if (updatedData.description !== undefined) {
      updatedData.description = normalizeRichText(updatedData.description);
    }

    // Generate slug if title is updated
    if (updatedData.title) {
      updatedData.slug = updatedData.title
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9\-]/g, "");

      // Check for duplicate slug excluding current record
      const existing = await StudentLife.findOne({
        slug: updatedData.slug,
        _id: { $ne: req.params.id },
      });

      if (existing) {
        return res.status(400).json({
          status: false,
          message: "A record with similar title already exists",
        });
      }
    }

    // Handle is_active (FormData sends booleans as strings)
    if (updatedData.is_active !== undefined) {
      updatedData.is_active = (
        updatedData.is_active === true || 
        updatedData.is_active === "true" || 
        updatedData.is_active === "1"
      );
    }

    // Handle sort_order
    if (updatedData.sort_order !== undefined) {
      updatedData.sort_order = String(updatedData.sort_order);
    }

    // 🔹 Find existing record (for old banner)
    const existingRecord = await StudentLife.findById(req.params.id);
    if (!existingRecord) {
      return res.status(404).json({
        status: false,
        message: "Student Life entry not found",
      });
    }

    // 🔹 Handle banner update
    if (
      req.files?.images &&
      Array.isArray(req.files.images) &&
      req.files.images.length > 0
    ) {
      // 🗑 Remove old banner file
      if (existingRecord.banner) {
        const oldPath = path.join(
          __dirname,
          "..",
          existingRecord.banner.replace(/^\//, "") // Remove leading slash
        );

        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }

      // ✅ Set new banner
      updatedData.banner = `/uploads/commites-banner/${req.files.images[0].filename}`;
    }

    // 🔹 Update record
    const updated = await StudentLife.findByIdAndUpdate(
      req.params.id,
      updatedData,
      { new: true }
    );

    res.json({
      status: true,
      message: "Student life updated successfully",
      data: updated,
    });

  } catch (err) {
    res.status(500).json({
      status: false,
      message: "Error updating student life",
      error: err.message,
    });
  }
};




// 👉 Delete
const deleteStudentLife = async (req, res) => {
  try {
    const deleted = await StudentLife.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        status: false,
        message: "Student Life item not found"
      });
    }

    res.json({
      status: true,
      message: "Student Life item deleted successfully",
      data: deleted
    });

  } catch (err) {
    res.status(500).json({
      status: false,
      message: "Error deleting Student Life",
      error: err.message
    });
  }
};


module.exports = {
  createStudentLife,
  getStudentLife,
  getStudentLifeById,
  updateStudentLife,
  deleteStudentLife,
};