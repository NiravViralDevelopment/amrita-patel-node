const Publication = require("../models/publicationModel");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ---------- MULTER SETUP ----------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../uploads/publications");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "publication-" + unique + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") return cb(null, true);
    cb(new Error("Only PDF files are allowed"));
  },
}).single("pdf");

// ---------- CREATE ----------
const createPublication = async (req, res) => {
  try {
    const { title, status } = req.body;

    if (!title) {
      return res
        .status(400)
        .json({ status: false, message: "Title is required" });
    }

    const trimmedTitle = title.trim();

    // duplicate title check
    const exists = await Publication.findOne({
      title: { $regex: new RegExp(`^${trimmedTitle}$`, "i") },
    });

    if (exists) {
      return res.status(400).json({
        status: false,
        message: "Publication title already exists",
      });
    }

    // handle pdf upload
    if (!req.file) {
      return res
        .status(400)
        .json({ status: false, message: "PDF is required" });
    }

    const pdfs = [`/uploads/publications/${req.file.filename}`];

    const data = await Publication.create({
      title: trimmedTitle,
      pdfs,
      status: status !== undefined ? status : true,
    });

    res
      .status(201)
      .json({ status: true, message: "Publication created", data });
  } catch (err) {
    res
      .status(500)
      .json({ status: false, message: err.message });
  }
};

// ---------- LIST WITH STATUS FILTER ----------
const getPublications = async (req, res) => {
  try {
    let filter = {};

    if (req.query.status !== undefined) {
      filter.status = req.query.status === "true";
    }

    const list = await Publication.find(filter).sort({ createdAt: -1 });

    res.json({
      status: true,
      message: "Publications fetched successfully",
      data: list,
    });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// ---------- GET BY ID ----------
const getPublicationById = async (req, res) => {
  try {
    const data = await Publication.findById(req.params.id);

    if (!data)
      return res
        .status(404)
        .json({ status: false, message: "Publication not found" });

    res.json({ status: true, message: "Publication fetched", data });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// ---------- UPDATE ----------
const updatePublication = async (req, res) => {
  try {
    const { title, existingPdf, status } = req.body;

    const existing = await Publication.findById(req.params.id);
    if (!existing)
      return res
        .status(404)
        .json({ status: false, message: "Publication not found" });

    // duplicate title check
    if (title) {
      const trimmedTitle = title.trim();
      const duplicate = await Publication.findOne({
        title: { $regex: new RegExp(`^${trimmedTitle}$`, "i") },
        _id: { $ne: req.params.id },
      });

      if (duplicate) {
        return res.status(400).json({
          status: false,
          message: "Publication title already exists",
        });
      }
    }

    let pdfs = existing.pdfs || [];

    // new pdf uploaded
    if (req.file) {
      if (existing.pdfs?.length) {
        existing.pdfs.forEach((p) => {
          const full = path.join(__dirname, "..", p);
          if (fs.existsSync(full)) fs.unlinkSync(full);
        });
      }
      pdfs = [`/uploads/publications/${req.file.filename}`];
    } else if (existingPdf) {
      pdfs = [existingPdf];
    }

    const updated = await Publication.findByIdAndUpdate(
      req.params.id,
      {
        title: title ? title.trim() : existing.title,
        pdfs,
        status: status !== undefined ? status : existing.status,
      },
      { new: true }
    );

    res.json({ status: true, message: "Publication updated", data: updated });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// ---------- DELETE ----------
const deletePublication = async (req, res) => {
  try {
    const publication = await Publication.findById(req.params.id);

    if (!publication)
      return res
        .status(404)
        .json({ status: false, message: "Publication not found" });

    if (publication.pdfs?.length) {
      publication.pdfs.forEach((p) => {
        const full = path.join(__dirname, "..", p);
        if (fs.existsSync(full)) fs.unlinkSync(full);
      });
    }

    await Publication.findByIdAndDelete(req.params.id);

    res.json({ status: true, message: "Publication deleted" });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

module.exports = {
  createPublication,
  getPublications,
  getPublicationById,
  updatePublication,
  deletePublication,
  upload,
};
