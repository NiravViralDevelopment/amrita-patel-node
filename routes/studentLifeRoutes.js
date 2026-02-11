const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const {
  createStudentLife,
  getStudentLife,
  getStudentLifeById,
  updateStudentLife,
  deleteStudentLife
} = require("../controllers/studentLifeController");

// Upload path for banner images
const uploadPath = "uploads/commites-banner";
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

// Multer config for banner images
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_"))
});

const upload = multer({ storage });

// Routes - accept images array for banner
router.post("/", upload.fields([{ name: "images", maxCount: 1 }]), createStudentLife);
router.get("/", getStudentLife);
router.get("/:id", getStudentLifeById);
router.put("/:id", upload.fields([{ name: "images", maxCount: 1 }]), updateStudentLife);
router.delete("/:id", deleteStudentLife);

module.exports = router;
