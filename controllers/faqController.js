const FAQ = require("../models/FAQ");

// CREATE
const createFAQ = async (req, res) => {
  try {
    // Accept both is_active and status for compatibility
    const statusValue = req.body.is_active !== undefined ? req.body.is_active : req.body.status;
    
    const item = new FAQ({
      question: req.body.question,
      answer: req.body.answer,
      status: statusValue !== undefined ? statusValue : true,
        // ✅ new fields
      sort_order: req.body.sort_order ?? 0,
    });

    await item.save();

    // Add is_active to response for frontend compatibility (keep status too)
    const responseData = item.toObject();
    responseData.is_active = responseData.status;

    res.status(201).json({
      status: true,
      message: "FAQ created successfully",
      data: responseData
    });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// GET ALL
// const getAllFAQ = async (req, res) => {
//   try {
//     const data = await FAQ.find().sort({ createdAt: -1 });

//     res.status(200).json({
//       status: true,
//       message: "FAQ fetched successfully",
//       data
//     });
//   } catch (err) {
//     res.status(500).json({ status: false, message: err.message });
//   }
// };

const getAllFAQ = async (req, res) => {
  try {
    let filter = {};

    // ?status=true / ?status=false or ?is_active=true / ?is_active=false
    if (req.query.status !== undefined) {
      const value = req.query.status.toString().toLowerCase();

      if (value === "true") filter.status = true;
      else if (value === "false") filter.status = false;
    } else if (req.query.is_active !== undefined) {
      const value = req.query.is_active.toString().toLowerCase();

      if (value === "true") filter.status = true;
      else if (value === "false") filter.status = false;
    }

    const data = await FAQ.find(filter).sort({ createdAt: -1 });

    // Add is_active to response for frontend compatibility (keep status too)
    const transformedData = data.map(item => {
      const itemObj = item.toObject();
      itemObj.is_active = itemObj.status;
      return itemObj;
    });

    res.status(200).json({
      status: true,
      message: "FAQ fetched successfully",
      data: transformedData
    });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};


// GET ONE
const getFAQById = async (req, res) => {
  try {
    const item = await FAQ.findById(req.params.id);

    if (!item)
      return res.status(404).json({ status: false, message: "Not found" });

    // Add is_active to response for frontend compatibility (keep status too)
    const responseData = item.toObject();
    responseData.is_active = responseData.status;

    res.status(200).json({
      status: true,
      message: "FAQ fetched successfully",
      data: responseData
    });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// UPDATE
const updateFAQ = async (req, res) => {
  try {
    const item = await FAQ.findById(req.params.id);
    if (!item)
      return res.status(404).json({ status: false, message: "Not found" });

    // Accept both is_active and status for compatibility
    const statusValue = req.body.is_active !== undefined ? req.body.is_active : req.body.status;

    item.question = req.body.question;
    item.answer = req.body.answer;
    if (statusValue !== undefined) {
      item.status = statusValue;
    }
    item.sort_order = req.body.sort_order ?? 0;

    await item.save();

    // Add is_active to response for frontend compatibility (keep status too)
    const responseData = item.toObject();
    responseData.is_active = responseData.status;

    res.status(200).json({
      status: true,
      message: "FAQ updated successfully",
      data: responseData
    });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

// DELETE
const deleteFAQ = async (req, res) => {
  try {
    const item = await FAQ.findById(req.params.id);
    if (!item)
      return res.status(404).json({ status: false, message: "Not found" });

    await item.deleteOne();

    res.status(200).json({
      status: true,
      message: "FAQ deleted successfully"
    });
  } catch (err) {
    res.status(500).json({ status: false, message: err.message });
  }
};

module.exports = {
  createFAQ,
  getAllFAQ,
  getFAQById,
  updateFAQ,
  deleteFAQ
};
