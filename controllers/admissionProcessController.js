const AdmissionProcess = require("../models/admissionProcessModel");

const createAdmissionProcess = async (req, res) => {
  try {
    const { title, description, existingImages } = req.body;
    if (!title) {
      return res.status(400).json({ status: false, message: "Title is required" });
    }
    let images = [];
    // Only allow single image - use first file if multiple uploaded
    if (req.files?.images) {
      const fileArray = Array.isArray(req.files.images) ? req.files.images : [req.files.images];
      if (fileArray.length > 0) {
        images = [`/uploads/admission-process/${fileArray[0].filename}`];
      }
    } else if (existingImages) {
      try {
        const parsed = JSON.parse(existingImages);
        images = Array.isArray(parsed) && parsed.length > 0 ? [parsed[0]] : [];
      } catch {
        images = [];
      }
    }
    const data = await AdmissionProcess.create({ title, description: description || "", images });
    res.status(201).json({ status: true, message: "Admission process entry created", data });
  } catch (err) {
    res.status(500).json({ status: false, message: "Error creating admission process entry", error: err.message });
  }
};

const getAdmissionProcess = async (req, res) => {
  try {
    const list = await AdmissionProcess.find().sort({ createdAt: -1 });
    res.json({ status: true, message: "Admission process list fetched", data: list });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const getAdmissionProcessById = async (req, res) => {
  try {
    const data = await AdmissionProcess.findById(req.params.id);
    if (!data) return res.status(404).json({ status: false, message: "Admission process entry not found" });
    res.json({ status: true, message: "Admission process entry fetched successfully", data });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const updateAdmissionProcess = async (req, res) => {
  try {
    const { title, description, existingImages } = req.body;
    const existing = await AdmissionProcess.findById(req.params.id);
    if (!existing) return res.status(404).json({ status: false, message: "Admission process entry not found" });
    
    let images = [];
    // If new image is uploaded, replace all old images with the new one (only single image allowed)
    if (req.files?.images) {
      const fileArray = Array.isArray(req.files.images) ? req.files.images : [req.files.images];
      if (fileArray.length > 0) {
        // Replace all images with just the new one
        images = [`/uploads/admission-process/${fileArray[0].filename}`];
      }
    } else if (existingImages) {
      // Keep existing image (only first one)
      try {
        const parsed = JSON.parse(existingImages);
        images = Array.isArray(parsed) && parsed.length > 0 ? [parsed[0]] : [];
      } catch {
        images = [];
      }
    } else {
      // No image provided, keep existing first image only
      images = Array.isArray(existing.images) && existing.images.length > 0 ? [existing.images[0]] : [];
    }
    
    const updated = await AdmissionProcess.findByIdAndUpdate(
      req.params.id,
      { title, description: description !== undefined ? description : existing.description, images },
      { new: true }
    );
    res.json({ status: true, message: "Admission process entry updated", data: updated });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const deleteAdmissionProcess = async (req, res) => {
  try {
    const deleted = await AdmissionProcess.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ status: false, message: "Admission process entry not found" });
    res.json({ status: true, message: "Admission process entry deleted", data: deleted });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

module.exports = {
  createAdmissionProcess,
  getAdmissionProcess,
  getAdmissionProcessById,
  updateAdmissionProcess,
  deleteAdmissionProcess,
};

