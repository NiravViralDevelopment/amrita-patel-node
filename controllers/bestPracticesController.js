const BestPractices = require("../models/bestPracticesModel");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Configure multer for PDF uploads
const pdfStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads/best-practices");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "best-practices-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const pdfUpload = multer({
  storage: pdfStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"), false);
    }
  },
}).array("pdfs", 10);

// Configure multer for image uploads
const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads/best-practices");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "best-practices-banner-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const imageUpload = multer({
  storage: imageStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit for images
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
}).single("bannerImage");

// CREATE
const createBestPractices = async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) {
      return res.status(400).json({ status: false, message: "Title is required" });
    }

    const bannerImagePath = req.file ? `/uploads/best-practices/${req.file.filename}` : null;

    const data = await BestPractices.create({
      title,
      description: description || "",
      pdfs: [],
      bannerImage: bannerImagePath,
    });

    res.status(201).json({ status: true, message: "Best Practices entry created", data });
  } catch (err) {
    res.status(500).json({ status: false, message: "Error creating best practices entry", error: err.message });
  }
};

// LIST
const getBestPractices = async (req, res) => {
  try {
    const list = await BestPractices.find().sort({ createdAt: -1 });
    res.json({ status: true, message: "Best Practices list fetched", data: list });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// GET BY ID
const getBestPracticesById = async (req, res) => {
  try {
    const data = await BestPractices.findById(req.params.id);
    if (!data) return res.status(404).json({ status: false, message: "Best Practices entry not found" });
    res.json({ status: true, message: "Best Practices entry fetched successfully", data });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// UPDATE
const updateBestPractices = async (req, res) => {
  try {
    const { title, description } = req.body;
    const existing = await BestPractices.findById(req.params.id);
    if (!existing) return res.status(404).json({ status: false, message: "Best Practices entry not found" });

    const updateData = {
      title,
      description: description !== undefined ? description : existing.description,
    };

    // Handle banner image upload
    if (req.file) {
      // Delete old banner image if exists
      if (existing.bannerImage) {
        const oldImagePath = path.join(__dirname, "..", existing.bannerImage);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      updateData.bannerImage = `/uploads/best-practices/${req.file.filename}`;
    }

    const updated = await BestPractices.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    res.json({ status: true, message: "Best Practices entry updated", data: updated });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// DELETE
const deleteBestPractices = async (req, res) => {
  try {
    const entry = await BestPractices.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ status: false, message: "Best Practices entry not found" });
    }

    // Delete PDFs
    if (entry.pdfs && Array.isArray(entry.pdfs)) {
      entry.pdfs.forEach((pdfPath) => {
        const fullPath = path.join(__dirname, "..", pdfPath);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      });
    }

    // Delete banner image
    if (entry.bannerImage) {
      const bannerImagePath = path.join(__dirname, "..", entry.bannerImage);
      if (fs.existsSync(bannerImagePath)) {
        fs.unlinkSync(bannerImagePath);
      }
    }

    const deleted = await BestPractices.findByIdAndDelete(req.params.id);
    res.json({ status: true, message: "Best Practices entry deleted", data: deleted });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

module.exports = {
  createBestPractices,
  getBestPractices,
  getBestPracticesById,
  updateBestPractices,
  deleteBestPractices,
  upload: pdfUpload,
  imageUpload,
};

