const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const router = express.Router();

const {
  createFieldTestimonial,
  getFieldTestimonials,
  getFieldTestimonialById,
  updateFieldTestimonial,
  deleteFieldTestimonial,
} = require("../controllers/fieldTestimonialController");

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads/field-testimonials");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "field-testimonial-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
}).single("image");

router.post("/", upload, createFieldTestimonial);
router.get("/", getFieldTestimonials);
router.get("/:id", getFieldTestimonialById);
router.put("/:id", upload, updateFieldTestimonial);
router.delete("/:id", deleteFieldTestimonial);

module.exports = router;

