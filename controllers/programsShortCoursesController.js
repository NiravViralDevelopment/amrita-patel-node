const ProgramsShortCourses = require("../models/programsShortCoursesModel");
const fs = require("fs");
const path = require("path");

const createProgramsShortCourses = async (req, res) => {
  try {
    const { title, description, description_2, existingImages } = req.body;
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
    // Only allow single image upload
    if (req.files?.images && Array.isArray(req.files.images) && req.files.images.length > 0) {
      // Replace any existing images with the new single image
      images = [`/uploads/programs-short-courses/${req.files.images[0].filename}`];
    }
    const data = await ProgramsShortCourses.create({ 
      title, 
      description: description || "", 
      description_2: description_2 || "",
      images 
    });
    res.status(201).json({ status: true, message: "Program created", data });
  } catch (err) {
    res.status(500).json({ status: false, message: "Error creating program", error: err.message });
  }
};

const getProgramsShortCourses = async (req, res) => {
  try {
    const list = await ProgramsShortCourses.find().sort({ createdAt: -1 });
    res.json({ status: true, message: "Programs list fetched", data: list });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const getProgramsShortCoursesById = async (req, res) => {
  try {
    const data = await ProgramsShortCourses.findById(req.params.id);
    if (!data) return res.status(404).json({ status: false, message: "Program not found" });
    res.json({ status: true, message: "Program fetched successfully", data });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const updateProgramsShortCourses = async (req, res) => {
  try {
    const { title, description, description_2, existingImages } = req.body;
    const existing = await ProgramsShortCourses.findById(req.params.id);
    if (!existing) return res.status(404).json({ status: false, message: "Program not found" });
    
    let images = [];
    
    // If new image is uploaded, replace old image(s) and delete old file(s)
    if (req.files?.images && Array.isArray(req.files.images) && req.files.images.length > 0) {
      // Delete old image file(s) from upload folder
      if (existing.images && Array.isArray(existing.images) && existing.images.length > 0) {
        existing.images.forEach((oldImagePath) => {
          if (oldImagePath) {
            // Remove leading slash if present and construct full path
            const filePath = oldImagePath.startsWith('/') 
              ? oldImagePath.substring(1) 
              : oldImagePath;
            const fullPath = path.join(process.cwd(), filePath);
            
            // Check if file exists and delete it
            if (fs.existsSync(fullPath)) {
              try {
                fs.unlinkSync(fullPath);
                console.log(`Deleted old image: ${fullPath}`);
              } catch (deleteErr) {
                console.error(`Error deleting old image ${fullPath}:`, deleteErr.message);
              }
            }
          }
        });
      }
      // Set new single image
      images = [`/uploads/programs-short-courses/${req.files.images[0].filename}`];
    } else if (existingImages) {
      // Keep existing images if no new image uploaded
      try {
        const parsed = JSON.parse(existingImages);
        images = Array.isArray(parsed) ? parsed : existing.images || [];
      } catch {
        images = existing.images || [];
      }
    } else {
      // No new image and no existingImages in request, keep current images
      images = existing.images || [];
    }
    
    const updateData = {
      title,
      description: description !== undefined ? description : existing.description,
      description_2: description_2 !== undefined ? description_2 : existing.description_2,
      images
    };
    
    const updated = await ProgramsShortCourses.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    res.json({ status: true, message: "Program updated", data: updated });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

const deleteProgramsShortCourses = async (req, res) => {
  try {
    const deleted = await ProgramsShortCourses.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ status: false, message: "Program not found" });
    
    // Delete associated image file(s) from upload folder
    if (deleted.images && Array.isArray(deleted.images) && deleted.images.length > 0) {
      deleted.images.forEach((imagePath) => {
        if (imagePath) {
          // Remove leading slash if present and construct full path
          const filePath = imagePath.startsWith('/') 
            ? imagePath.substring(1) 
            : imagePath;
          const fullPath = path.join(process.cwd(), filePath);
          
          // Check if file exists and delete it
          if (fs.existsSync(fullPath)) {
            try {
              fs.unlinkSync(fullPath);
              console.log(`Deleted image file: ${fullPath}`);
            } catch (deleteErr) {
              console.error(`Error deleting image file ${fullPath}:`, deleteErr.message);
            }
          }
        }
      });
    }
    
    res.json({ status: true, message: "Program deleted", data: deleted });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

module.exports = {
  createProgramsShortCourses,
  getProgramsShortCourses,
  getProgramsShortCoursesById,
  updateProgramsShortCourses,
  deleteProgramsShortCourses,
};

