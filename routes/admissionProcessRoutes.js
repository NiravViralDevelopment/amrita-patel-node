const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const uploadPath = "uploads/admission-process";
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_")),
});
const upload = multer({ storage });
const {
  createAdmissionProcess,
  getAdmissionProcess,
  getAdmissionProcessById,
  updateAdmissionProcess,
  deleteAdmissionProcess,
} = require("../controllers/admissionProcessController");
router.post("/", upload.fields([{ name: "images", maxCount: 1 }]), createAdmissionProcess);
router.get("/", getAdmissionProcess);
router.get("/:id", getAdmissionProcessById);
router.put("/:id", upload.fields([{ name: "images", maxCount: 1 }]), updateAdmissionProcess);
router.delete("/:id", deleteAdmissionProcess);
module.exports = router;

