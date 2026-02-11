const SeminarsWorkshops = require("../models/seminarsWorkshopsModel");

const createSeminarsWorkshops = async (req, res) => {
  try {
    const { title, description, date, venue, existingImages } = req.body;
    if (!title) {
      return res.status(400).json({ status: false, message: "Title is required" });
    }
    let images = [];
    if (existingImages) {
      try {
        const parsed = JSON.parse(existingImages);
        images = Array.isArray(parsed) ? parsed : [];
      } catch {
        images = [];
      }
    }
    if (req.files?.images && Array.isArray(req.files.images)) {
      req.files.images.forEach((file) => {
        images.push(`/uploads/seminars-workshops/${file.filename}`);
      });
    }
    const data = await SeminarsWorkshops.create({ title, description: description || "", date: date || "", venue: venue || "", images });
    res.status(201).json({ status: true, message: "Seminar/Workshop created", data });
  } catch (err) {
    res.status(500).json({ status: false, message: "Error creating seminar/workshop", error: err.message });
  }
};

const getSeminarsWorkshops = async (req, res) => {
  try {
    const list = await SeminarsWorkshops.find().sort({ createdAt: -1 });
    res.json({ status: true, message: "Seminars/Workshops list fetched", data: list });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const getSeminarsWorkshopsById = async (req, res) => {
  try {
    const data = await SeminarsWorkshops.findById(req.params.id);
    if (!data) return res.status(404).json({ status: false, message: "Seminar/Workshop not found" });
    res.json({ status: true, message: "Seminar/Workshop fetched successfully", data });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const updateSeminarsWorkshops = async (req, res) => {
  try {
    const { title, description, date, venue, existingImages } = req.body;
    const existing = await SeminarsWorkshops.findById(req.params.id);
    if (!existing) return res.status(404).json({ status: false, message: "Seminar/Workshop not found" });
    let images = existing.images || [];
    if (existingImages) {
      try {
        const parsed = JSON.parse(existingImages);
        images = Array.isArray(parsed) ? parsed : existing.images || [];
      } catch {
        images = existing.images || [];
      }
    }
    if (req.files?.images && Array.isArray(req.files.images)) {
      req.files.images.forEach((file) => {
        images.push(`/uploads/seminars-workshops/${file.filename}`);
      });
    }
    const updated = await SeminarsWorkshops.findByIdAndUpdate(
      req.params.id,
      { title, description: description !== undefined ? description : existing.description, date: date !== undefined ? date : existing.date, venue: venue !== undefined ? venue : existing.venue, images },
      { new: true }
    );
    res.json({ status: true, message: "Seminar/Workshop updated", data: updated });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const deleteSeminarsWorkshops = async (req, res) => {
  try {
    const deleted = await SeminarsWorkshops.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ status: false, message: "Seminar/Workshop not found" });
    res.json({ status: true, message: "Seminar/Workshop deleted", data: deleted });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

module.exports = {
  createSeminarsWorkshops,
  getSeminarsWorkshops,
  getSeminarsWorkshopsById,
  updateSeminarsWorkshops,
  deleteSeminarsWorkshops,
};

