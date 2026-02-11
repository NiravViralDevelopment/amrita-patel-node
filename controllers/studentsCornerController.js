const StudentsCorner = require("../models/studentsCornerModel");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Configure multer for PDF uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads/students-corner");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "students-corner-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"), false);
    }
  },
}).single("pdfs"); // Allow only one PDF

// CREATE
const createStudentsCorner = async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) {
      return res.status(400).json({ status: false, message: "Title is required" });
    }

    if (!req.file) {
      return res.status(400).json({ status: false, message: "PDF document is required" });
    }

    const pdfs = [`/uploads/students-corner/${req.file.filename}`];

    const data = await StudentsCorner.create({
      title,
      description: description || "",
      pdfs,
    });

    res.status(201).json({ status: true, message: "Students Corner entry created", data });
  } catch (err) {
    res.status(500).json({ status: false, message: "Error creating students corner entry", error: err.message });
  }
};

// LIST
const getStudentsCorner = async (req, res) => {
  try {
    const list = await StudentsCorner.find().sort({ createdAt: -1 });
    res.json({ status: true, message: "Students Corner list fetched", data: list });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// GET BY ID
const getStudentsCornerById = async (req, res) => {
  try {
    const data = await StudentsCorner.findById(req.params.id);
    if (!data) return res.status(404).json({ status: false, message: "Students Corner entry not found" });
    res.json({ status: true, message: "Students Corner entry fetched successfully", data });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// UPDATE
const updateStudentsCorner = async (req, res) => {
  try {
    const { title, description, existingPdf, removeOldPdf } = req.body;
    const existing = await StudentsCorner.findById(req.params.id);
    if (!existing) return res.status(404).json({ status: false, message: "Students Corner entry not found" });

    let pdfs = [];

    // If new PDF is uploaded
    if (req.file) {
      // Remove old PDF files if they exist
      if (existing.pdfs && Array.isArray(existing.pdfs)) {
        existing.pdfs.forEach((pdfPath) => {
          const fullPath = path.join(__dirname, "..", pdfPath);
          if (fs.existsSync(fullPath)) {
            try {
              fs.unlinkSync(fullPath);
            } catch (err) {
              console.error(`Error deleting old PDF: ${err.message}`);
            }
          }
        });
      }
      pdfs = [`/uploads/students-corner/${req.file.filename}`];
    } else if (existingPdf) {
      // Keep existing PDF
      pdfs = [existingPdf];
    } else if (removeOldPdf === "true") {
      // Remove old PDF but no new one provided
      if (existing.pdfs && Array.isArray(existing.pdfs)) {
        existing.pdfs.forEach((pdfPath) => {
          const fullPath = path.join(__dirname, "..", pdfPath);
          if (fs.existsSync(fullPath)) {
            try {
              fs.unlinkSync(fullPath);
            } catch (err) {
              console.error(`Error deleting old PDF: ${err.message}`);
            }
          }
        });
      }
      return res.status(400).json({ status: false, message: "PDF document is required" });
    } else {
      // Keep existing PDFs (fallback)
      pdfs = existing.pdfs || [];
    }

    if (pdfs.length === 0) {
      return res.status(400).json({ status: false, message: "PDF document is required" });
    }

    const updated = await StudentsCorner.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description: description !== undefined ? description : existing.description,
        pdfs,
      },
      { new: true }
    );

    res.json({ status: true, message: "Students Corner entry updated", data: updated });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// DELETE
const deleteStudentsCorner = async (req, res) => {
  try {
    const entry = await StudentsCorner.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ status: false, message: "Students Corner entry not found" });
    }

    // Delete associated PDF files
    if (entry.pdfs && Array.isArray(entry.pdfs)) {
      entry.pdfs.forEach((pdfPath) => {
        const fullPath = path.join(__dirname, "..", pdfPath);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      });
    }

    const deleted = await StudentsCorner.findByIdAndDelete(req.params.id);
    res.json({ status: true, message: "Students Corner entry deleted", data: deleted });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

module.exports = {
  createStudentsCorner,
  getStudentsCorner,
  getStudentsCornerById,
  updateStudentsCorner,
  deleteStudentsCorner,
  upload,
};

