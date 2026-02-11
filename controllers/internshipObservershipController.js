const InternshipObservership = require("../models/internshipObservershipModel");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads/internship-observership");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "internship-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"), false);
    }
  },
}).array("pdfs", 10);

const createInternshipObservership = async (req, res) => {
  try {
    const { title, description,description_1,description_2, banner_image, existingPdfs } = req.body;
    if (!title) {
      return res.status(400).json({ status: false, message: "Title is required" });
    }
    let pdfs = [];
    if (existingPdfs) {
      try {
        const parsed = JSON.parse(existingPdfs);
        pdfs = Array.isArray(parsed) ? parsed : [];
      } catch {
        pdfs = [];
      }
    }
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      req.files.forEach((file) => {
        pdfs.push(`/uploads/internship-observership/${file.filename}`);
      });
    }
    const data = await InternshipObservership.create({ 
      title, 
      description: description || "", 
      description_1: description_1 || "", 
      description_2: description_2 || "", 
      banner_image: banner_image || "",
      pdfs: pdfs || [] 
    });
    res.status(201).json({ status: true, message: "Internship/Observership entry created", data });
  } catch (err) {
    res.status(500).json({ status: false, message: "Error creating entry", error: err.message });
  }
};

const getInternshipObservership = async (req, res) => {
  try {
    const list = await InternshipObservership.find().sort({ createdAt: -1 });
    res.json({ status: true, message: "Internship/Observership list fetched", data: list });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const getInternshipObservershipById = async (req, res) => {
  try {
    const data = await InternshipObservership.findById(req.params.id);
    if (!data) return res.status(404).json({ status: false, message: "Entry not found" });
    res.json({ status: true, message: "Entry fetched successfully", data });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const updateInternshipObservership = async (req, res) => {
  try {
    const { title, description, description_1, description_2,banner_image, existingPdfs } = req.body;
    const existing = await InternshipObservership.findById(req.params.id);
    if (!existing) return res.status(404).json({ status: false, message: "Entry not found" });
    let pdfs = existing.pdfs || [];
    if (existingPdfs) {
      try {
        const parsed = JSON.parse(existingPdfs);
        pdfs = Array.isArray(parsed) ? parsed : existing.pdfs || [];
      } catch {
        pdfs = existing.pdfs || [];
      }
    }
    if (req.files && Array.isArray(req.files) && req.files.length > 0) {
      req.files.forEach((file) => {
        pdfs.push(`/uploads/internship-observership/${file.filename}`);
      });
    }
    const updated = await InternshipObservership.findByIdAndUpdate(
      req.params.id,
      { 
        title, 
        description: description !== undefined ? description : existing.description, 
        description_1: description_1 !== undefined ? description_1 : existing.description_1, 
        description_2: description_2 !== undefined ? description_2 : existing.description_2, 
        banner_image: banner_image !== undefined ? banner_image : existing.banner_image,
        pdfs 
      },
      { new: true }
    );
    res.json({ status: true, message: "Entry updated", data: updated });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const deleteInternshipObservership = async (req, res) => {
  try {
    const entry = await InternshipObservership.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ status: false, message: "Entry not found" });
    }
    if (entry.pdfs && Array.isArray(entry.pdfs)) {
      entry.pdfs.forEach((pdfPath) => {
        const fullPath = path.join(__dirname, "..", pdfPath);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      });
    }
    const deleted = await InternshipObservership.findByIdAndDelete(req.params.id);
    res.json({ status: true, message: "Entry deleted", data: deleted });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

module.exports = {
  createInternshipObservership,
  getInternshipObservership,
  getInternshipObservershipById,
  updateInternshipObservership,
  deleteInternshipObservership,
  upload,
};

