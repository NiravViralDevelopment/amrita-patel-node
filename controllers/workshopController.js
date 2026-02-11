const Workshop = require("../models/workshopModel");
const fs = require("fs");
const path = require("path");

// CREATE
const createWorkshop = async (req, res) => {
  try {
    const {
      title,
      eventDate,
      eventType,
      leadSpeaker,
      coFacilitator,
      venue,
      gallery,
      isActive
    } = req.body;

    if (!title || !eventDate) {
      return res.status(400).json({
        status: false,
        message: "Title and Event Date are required",
      });
    }

    // Parse gallery if it's a string
    let galleryArray = [];
    if (gallery) {
      try {
        galleryArray = typeof gallery === 'string' ? JSON.parse(gallery) : gallery;
        if (!Array.isArray(galleryArray)) galleryArray = [];
      } catch {
        galleryArray = [];
      }
    }

    // Handle uploaded gallery images
    if (req.files?.galleryImages && Array.isArray(req.files.galleryImages)) {
      const galleryTitles = req.body.galleryTitles ? (typeof req.body.galleryTitles === 'string' ? JSON.parse(req.body.galleryTitles) : req.body.galleryTitles) : [];
      const galleryDescriptions = req.body.galleryDescriptions ? (typeof req.body.galleryDescriptions === 'string' ? JSON.parse(req.body.galleryDescriptions) : req.body.galleryDescriptions) : [];
      
      req.files.galleryImages.forEach((file, index) => {
        galleryArray.push({
          title: galleryTitles[index] || `Gallery Item ${index + 1}`,
          description: galleryDescriptions[index] || "",
          images: `/uploads/workshops/${file.filename}`
        });
      });
    }

    const data = await Workshop.create({
      title,
      eventDate,
      eventType: eventType || "online",
      leadSpeaker: leadSpeaker || "",
      coFacilitator: coFacilitator || "",
      venue: venue || "",
      gallery: galleryArray,
      isActive: isActive !== undefined ? (isActive === 'true' || isActive === true) : true
    });

    res.status(201).json({
      status: true,
      message: "Workshop created successfully",
      data
    });

  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// LIST
// const getWorkshops = async (req, res) => {
//   try {
//     const list = await Workshop.find().sort({ createdAt: -1 });

//     res.json({
//       status: true,
//       message: "Workshops fetched successfully",
//       data: list
//     });
//   } catch (err) {
//     res.status(500).json({ status: false, message: err.message });
//   }
// };

const getWorkshops = async (req, res) => {
  try {
    let filter = {};

    // if isActive query exists
    if (req.query.isActive !== undefined) {
      const isActiveValue = req.query.isActive.toString().toLowerCase();

      if (isActiveValue === "true") filter.isActive = true;
      else if (isActiveValue === "false") filter.isActive = false;
    }

    const list = await Workshop.find(filter).sort({ createdAt: -1 });

    res.json({
      status: true,
      message: "Workshops fetched successfully",
      data: list
    });

  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};



// GET BY ID
const getWorkshopById = async (req, res) => {
  try {
    const data = await Workshop.findById(req.params.id);

    if (!data)
      return res.status(404).json({
        status: false,
        message: "Workshop not found",
      });

    res.json({
      status: true,
      message: "Workshop fetched successfully",
      data
    });

  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// UPDATE
const updateWorkshop = async (req, res) => {
  try {
    const existing = await Workshop.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        status: false,
        message: "Workshop not found",
      });
    }

    const {
      title,
      eventDate,
      eventType,
      leadSpeaker,
      coFacilitator,
      venue,
      gallery,
      isActive
    } = req.body;

    // Parse gallery if it's a string
    let galleryArray = existing.gallery || [];
    if (gallery) {
      try {
        galleryArray = typeof gallery === 'string' ? JSON.parse(gallery) : gallery;
        if (!Array.isArray(galleryArray)) galleryArray = existing.gallery || [];
      } catch {
        galleryArray = existing.gallery || [];
      }
    }

    // Handle uploaded gallery images
    if (req.files?.galleryImages && Array.isArray(req.files.galleryImages)) {
      const galleryTitles = req.body.galleryTitles ? (typeof req.body.galleryTitles === 'string' ? JSON.parse(req.body.galleryTitles) : req.body.galleryTitles) : [];
      const galleryDescriptions = req.body.galleryDescriptions ? (typeof req.body.galleryDescriptions === 'string' ? JSON.parse(req.body.galleryDescriptions) : req.body.galleryDescriptions) : [];
      
      req.files.galleryImages.forEach((file, index) => {
        galleryArray.push({
          title: galleryTitles[index] || `Gallery Item ${index + 1}`,
          description: galleryDescriptions[index] || "",
          images: `/uploads/workshops/${file.filename}`
        });
      });
    }

    // Delete old gallery images if they were removed
    const imagesToDelete = req.body.imagesToDelete;
    if (imagesToDelete) {
      try {
        const deleteList = typeof imagesToDelete === 'string' ? JSON.parse(imagesToDelete) : imagesToDelete;
        if (Array.isArray(deleteList)) {
          deleteList.forEach((imagePath) => {
            if (imagePath && imagePath.startsWith('/uploads/workshops/')) {
              const filePath = path.join(__dirname, '..', imagePath);
              if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
              }
            }
          });
        }
      } catch (err) {
        console.error('Error deleting images:', err);
      }
    }

    const updated = await Workshop.findByIdAndUpdate(
      req.params.id,
      {
        title: title !== undefined ? title : existing.title,
        eventDate: eventDate !== undefined ? eventDate : existing.eventDate,
        eventType: eventType !== undefined ? eventType : existing.eventType,
        leadSpeaker: leadSpeaker !== undefined ? leadSpeaker : existing.leadSpeaker,
        coFacilitator: coFacilitator !== undefined ? coFacilitator : existing.coFacilitator,
        venue: venue !== undefined ? venue : existing.venue,
        gallery: galleryArray,
        isActive: isActive !== undefined ? (isActive === 'true' || isActive === true) : existing.isActive
      },
      { new: true }
    );

    res.json({
      status: true,
      message: "Workshop updated successfully",
      data: updated
    });

  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// DELETE
const deleteWorkshop = async (req, res) => {
  try {
    const deleted = await Workshop.findById(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({
        status: false,
        message: "Workshop not found",
      });
    }

    // Delete associated gallery images
    if (deleted.gallery && Array.isArray(deleted.gallery)) {
      deleted.gallery.forEach((item) => {
        if (item.images && item.images.startsWith('/uploads/workshops/')) {
          const filePath = path.join(__dirname, '..', item.images);
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }
      });
    }

    await Workshop.findByIdAndDelete(req.params.id);

    res.json({
      status: true,
      message: "Workshop deleted successfully"
    });

  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

module.exports = {
  createWorkshop,
  getWorkshops,
  getWorkshopById,
  updateWorkshop,
  deleteWorkshop
};
