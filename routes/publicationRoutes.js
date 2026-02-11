const express = require("express");
const router = express.Router();

const {
  createPublication,
  getPublications,
  getPublicationById,
  updatePublication,
  deletePublication,
  upload,
} = require("../controllers/publicationController");

// CREATE
router.post("/", upload, createPublication);

// LIST (supports ?status=true / false)
router.get("/", getPublications);

// GET BY ID
router.get("/:id", getPublicationById);

// UPDATE
router.put("/:id", upload, updatePublication);

// DELETE
router.delete("/:id", deletePublication);

module.exports = router;
