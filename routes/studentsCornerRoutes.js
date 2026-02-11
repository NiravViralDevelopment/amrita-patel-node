const express = require("express");
const router = express.Router();
const {
  createStudentsCorner,
  getStudentsCorner,
  getStudentsCornerById,
  updateStudentsCorner,
  deleteStudentsCorner,
  upload,
} = require("../controllers/studentsCornerController");

// POST - Create students corner entry
router.post("/", upload, createStudentsCorner);

// GET - Get all students corner entries
router.get("/", getStudentsCorner);

// GET - Get students corner entry by ID
router.get("/:id", getStudentsCornerById);

// PUT - Update students corner entry
router.put("/:id", upload, updateStudentsCorner);

// DELETE - Delete students corner entry
router.delete("/:id", deleteStudentsCorner);

module.exports = router;

