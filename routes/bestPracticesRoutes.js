const express = require("express");
const router = express.Router();
const {
  createBestPractices,
  getBestPractices,
  getBestPracticesById,
  updateBestPractices,
  deleteBestPractices,
  imageUpload,
} = require("../controllers/bestPracticesController");

router.post("/", imageUpload, createBestPractices);
router.get("/", getBestPractices);
router.get("/:id", getBestPracticesById);
router.put("/:id", imageUpload, updateBestPractices);
router.delete("/:id", deleteBestPractices);

module.exports = router;

