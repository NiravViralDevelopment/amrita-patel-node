const express = require("express");
const router = express.Router();
const {
  createFaculty,
  getFaculty,
  getFacultyById,
  updateFaculty,
  deleteFaculty,
  upload,
} = require("../controllers/facultyController");
router.post("/", upload, createFaculty);
router.get("/", getFaculty);
router.get("/:id", getFacultyById);
router.put("/:id", upload, updateFaculty);
router.delete("/:id", deleteFaculty);
module.exports = router;

