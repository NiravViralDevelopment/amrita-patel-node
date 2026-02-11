const express = require("express");
const router = express.Router();
const {
  createInternshipObservership,
  getInternshipObservership,
  getInternshipObservershipById,
  updateInternshipObservership,
  deleteInternshipObservership,
} = require("../controllers/internshipObservershipController");
router.post("/", createInternshipObservership);
router.get("/", getInternshipObservership);
router.get("/:id", getInternshipObservershipById);
router.put("/:id", updateInternshipObservership);
router.delete("/:id", deleteInternshipObservership);
module.exports = router;

