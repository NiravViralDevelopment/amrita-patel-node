const Course = require("../models/Course");

// Create Course
exports.createCourse = async (req, res) => {
  try {
    const { name, description, status } = req.body;
    const trimmedName = (name || '').trim();
    
    const existingCourse = await Course.findOne({
      name: { $regex: new RegExp(`^${trimmedName}$`, 'i') }
    });

    if (existingCourse) {
      return res.status(400).json({
        status: false,
        message: "A course with this name already exists. Please use a different name.",
        error: "Duplicate name",
        data: null,
      });
    }

    const course = new Course({ name: trimmedName, description, status });
    await course.save();

    res.status(201).json({
      status: true,
      message: "Course created successfully",
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Error creating course",
      error: error.message,
    });
  }
};

// Get All Courses
// exports.getAllCourses = async (req, res) => {
//   try {
//     const courses = await Course.find().sort({ createdAt: -1 });

//     res.status(200).json({
//       status: true,
//       message: "Courses fetched successfully",
//       data: courses,
//     });
//   } catch (error) {
//     res.status(500).json({
//       status: false,
//       message: "Error fetching courses",
//       error: error.message,
//     });
//   }
// };

exports.getAllCourses = async (req, res) => {
  try {
    let filter = {};

    // status filter support: ?status=true / ?status=false
    if (req.query.status !== undefined) {
      const value = req.query.status.toString().toLowerCase();

      if (value === "true") filter.status = true;
      else if (value === "false") filter.status = false;
    }

    const courses = await Course.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      status: true,
      message: "Courses fetched successfully",
      data: courses,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Error fetching courses",
      error: error.message,
    });
  }
};


// Get Course By ID
exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        status: false,
        message: "Course not found",
      });
    }

    res.status(200).json({
      status: true,
      message: "Course fetched successfully",
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Error fetching course",
      error: error.message,
    });
  }
};

// Update Course
exports.updateCourse = async (req, res) => {
  try {
    const { name, description, status } = req.body;

    // Check for duplicate name if name is being updated (case-insensitive)
    if (name) {
      const trimmedName = (name || '').trim();
      const existingCourse = await Course.findOne({
        name: { $regex: new RegExp(`^${trimmedName}$`, 'i') },
        _id: { $ne: req.params.id } // Exclude current course from duplicate check
      });

      if (existingCourse) {
        return res.status(400).json({
          status: false,
          message: "A course with this name already exists. Please use a different name.",
          error: "Duplicate name",
          data: null,
        });
      }
    }

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { 
        name: name ? name.trim() : undefined,
        description: description !== undefined ? description : undefined,
        status: status !== undefined ? status : undefined
      },
      { new: true, runValidators: true }
    );

    if (!course) {
      return res.status(404).json({
        status: false,
        message: "Course not found",
      });
    }

    res.status(200).json({
      status: true,
      message: "Course updated successfully",
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Error updating course",
      error: error.message,
    });
  }
};

// Delete Course
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
      return res.status(404).json({
        status: false,
        message: "Course not found",
      });
    }

    res.status(200).json({
      status: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Error deleting course",
      error: error.message,
    });
  }
};
