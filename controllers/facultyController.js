const Faculty = require("../models/facultyModel");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads/faculty");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "faculty-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
}).fields([
  { name: "image", maxCount: 1 },
  { name: "bannerImage", maxCount: 1 }
]);

const createFaculty = async (req, res) => {
  try {
    const { name, designation, department, email, phone, bio, specialization, description, existingBannerImage } = req.body;
    if (!name) {
      return res.status(400).json({ status: false, message: "Name is required" });
    }

    // Check for duplicate name (case-insensitive)
    const trimmedName = (name || '').trim();
    const existingFaculty = await Faculty.findOne({
      name: { $regex: new RegExp(`^${trimmedName}$`, 'i') }
    });

    if (existingFaculty) {
      return res.status(400).json({
        status: false,
        message: "A faculty member with this name already exists. Please use a different name.",
        error: "Duplicate name",
        data: null,
      });
    }

    // Handle image field
    let image = "";
    if (req.files?.image) {
      const imageFile = Array.isArray(req.files.image) ? req.files.image[0] : req.files.image;
      image = `/uploads/faculty/${imageFile.filename}`;
    }
    
    // Handle banner image
    let bannerImage = "";
    if (req.files?.bannerImage) {
      const bannerFile = Array.isArray(req.files.bannerImage) ? req.files.bannerImage[0] : req.files.bannerImage;
      bannerImage = `/uploads/faculty/${bannerFile.filename}`;
    } else if (existingBannerImage) {
      bannerImage = existingBannerImage;
    }
    
    const data = await Faculty.create({
      name: trimmedName,
      designation: designation || "",
      department: department || "",
      email: email || "",
      phone: phone || "",
      bio: bio || "",
      description: description || "",
      specialization: specialization || "",
      image,
      bannerImage,
    });
    res.status(201).json({ status: true, message: "Faculty member created", data });
  } catch (err) {
    res.status(500).json({ status: false, message: "Error creating faculty member", error: err.message });
  }
};

const getFaculty = async (req, res) => {
  try {
    const list = await Faculty.find().sort({ createdAt: -1 });
    res.json({ status: true, message: "Faculty list fetched", data: list });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const getFacultyById = async (req, res) => {
  try {
    const data = await Faculty.findById(req.params.id);
    if (!data) return res.status(404).json({ status: false, message: "Faculty member not found" });
    res.json({ status: true, message: "Faculty member fetched successfully", data });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const updateFaculty = async (req, res) => {
  try {
    const { name, designation, department, email, phone, bio, specialization, description, existingBannerImage } = req.body;
    const existing = await Faculty.findById(req.params.id);
    if (!existing) return res.status(404).json({ status: false, message: "Faculty member not found" });
    
    // Check for duplicate name if name is being updated (case-insensitive)
    if (name) {
      const trimmedName = (name || '').trim();
      const existingFaculty = await Faculty.findOne({
        name: { $regex: new RegExp(`^${trimmedName}$`, 'i') },
        _id: { $ne: req.params.id } // Exclude current faculty from duplicate check
      });

      if (existingFaculty) {
        return res.status(400).json({
          status: false,
          message: "A faculty member with this name already exists. Please use a different name.",
          error: "Duplicate name",
          data: null,
        });
      }
    }
    
    // Handle image field
    let image = existing.image || "";
    if (req.files?.image) {
      // Delete old image if exists
      if (existing.image) {
        const oldPath = path.join(__dirname, "..", existing.image);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      const imageFile = Array.isArray(req.files.image) ? req.files.image[0] : req.files.image;
      image = `/uploads/faculty/${imageFile.filename}`;
    }
    
    // Handle banner image
    let bannerImage = existing.bannerImage || "";
    if (req.files?.bannerImage) {
      // Delete old banner image if exists
      if (existing.bannerImage) {
        const oldBannerPath = path.join(__dirname, "..", existing.bannerImage);
        if (fs.existsSync(oldBannerPath)) {
          fs.unlinkSync(oldBannerPath);
        }
      }
      const bannerFile = Array.isArray(req.files.bannerImage) ? req.files.bannerImage[0] : req.files.bannerImage;
      bannerImage = `/uploads/faculty/${bannerFile.filename}`;
    } else if (existingBannerImage) {
      bannerImage = existingBannerImage;
    }
    
    const updated = await Faculty.findByIdAndUpdate(
      req.params.id,
      {
        name: name ? name.trim() : existing.name,
        designation: designation !== undefined ? designation : existing.designation,
        department: department !== undefined ? department : existing.department,
        email: email !== undefined ? email : existing.email,
        phone: phone !== undefined ? phone : existing.phone,
        bio: bio !== undefined ? bio : existing.bio,
        description: description !== undefined ? description : existing.description,
        specialization: specialization !== undefined ? specialization : existing.specialization,
        image,
        bannerImage,
      },
      { new: true }
    );
    res.json({ status: true, message: "Faculty member updated", data: updated });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const deleteFaculty = async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.params.id);
    if (!faculty) {
      return res.status(404).json({ status: false, message: "Faculty member not found" });
    }
    if (faculty.image) {
      const imagePath = path.join(__dirname, "..", faculty.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    const deleted = await Faculty.findByIdAndDelete(req.params.id);
    res.json({ status: true, message: "Faculty member deleted", data: deleted });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

module.exports = {
  createFaculty,
  getFaculty,
  getFacultyById,
  updateFaculty,
  deleteFaculty,
  upload,
};

