const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");

const uploadPath = "uploads/workshops";
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_")),
});

const upload = multer({ storage });

const {
  createWorkshop,
  getWorkshops,
  getWorkshopById,
  updateWorkshop,
  deleteWorkshop
} = require("../controllers/workshopController");

router.post("/", upload.fields([{ name: "galleryImages", maxCount: 50 }]), createWorkshop);
router.get("/", getWorkshops);
router.get("/:id", getWorkshopById);
router.put("/:id", upload.fields([{ name: "galleryImages", maxCount: 50 }]), updateWorkshop);
router.delete("/:id", deleteWorkshop);

module.exports = router;
