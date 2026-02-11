const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const uploadPath = "uploads/programs-short-courses";
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadPath),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_")),
});
const upload = multer({ storage });
const {
  createProgramsShortCourses,
  getProgramsShortCourses,
  getProgramsShortCoursesById,
  updateProgramsShortCourses,
  deleteProgramsShortCourses,
} = require("../controllers/programsShortCoursesController");
router.post("/", upload.fields([{ name: "images", maxCount: 1 }]), createProgramsShortCourses);
router.get("/", getProgramsShortCourses);
router.get("/:id", getProgramsShortCoursesById);
router.put("/:id", upload.fields([{ name: "images", maxCount: 1 }]), updateProgramsShortCourses);
router.delete("/:id", deleteProgramsShortCourses);
module.exports = router;

