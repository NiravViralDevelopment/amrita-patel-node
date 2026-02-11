const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const uploadPath = "uploads/seminars-workshops";
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_")),
});
const upload = multer({ storage });
const {
  createSeminarsWorkshops,
  getSeminarsWorkshops,
  getSeminarsWorkshopsById,
  updateSeminarsWorkshops,
  deleteSeminarsWorkshops,
} = require("../controllers/seminarsWorkshopsController");
router.post("/", upload.fields([{ name: "images", maxCount: 20 }]), createSeminarsWorkshops);
router.get("/", getSeminarsWorkshops);
router.get("/:id", getSeminarsWorkshopsById);
router.put("/:id", upload.fields([{ name: "images", maxCount: 20 }]), updateSeminarsWorkshops);
router.delete("/:id", deleteSeminarsWorkshops);
module.exports = router;

