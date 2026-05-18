import {
  getAllCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
} from "../sevice/course-CRUD.js";

async function fetchAllCourses(req, res) {
  try {
    console.log("Fetching all courses...");
    const search = req.query.search;
    const courses = await getAllCourses(search);
    console.log(`Found ${courses.length} courses`);
    res.status(200).json(courses);
  } catch (error) {
    console.error("Error in fetchAllCourses:", error);
    res.status(500).json({
      error: "Error fetching courses",
      message: error.message,
    });
  }
}

async function getCourseById(req, res) {
  try {
    console.log("Fetching course with ID:", req.params.id);
    const course = await getCourse(req.params.id);
    if (!course) {
      return res.status(404).json({ error: "Course not found" });
    }
    console.log("Course found:", course.name);
    res.status(200).json(course);
  } catch (error) {
    console.error("Error in getCourseById:", error);
    res.status(500).json({
      error: "Error finding course",
      message: error.message,
    });
  }
}

async function addCourse(req, res) {
  try {
    console.log("=== ADD COURSE REQUEST ===");
    console.log("Request body:", req.body);
    console.log("Request file:", req.file);

   
    const { name, price, category, description } = req.body;

    if (!name || !price || !category) {
      console.log(" Missing required fields");
      return res.status(400).json({
        error: "Missing required fields",
        required: ["name", "price", "category"],
        received: { name: !!name, price: !!price, category: !!category },
      });
    }

    
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        error: "Invalid price value",
        message: "Price must be a positive number",
      });
    }

    const courseData = {
      name: name.trim(),
      price: parsedPrice,
      category: category.trim(),
      description: description ? description.trim() : "",
      picture: req.file ? req.file.filename : null,
    };

    console.log("Creating course with data:", courseData);
    const course = await createCourse(courseData);
    console.log(" Course created successfully:", course.id);

    res.status(201).json(course);
  } catch (error) {
    console.error(" Error in addCourse:", error);
    res.status(500).json({
      error: "Error creating course",
      message: error.message,
    });
  }
}

async function updateCourseById(req, res) {
  try {
    console.log("=== UPDATE COURSE REQUEST ===");
    console.log("Course ID:", req.params.id);
    console.log("Update data:", req.body);
    console.log("New file:", req.file);

    const courseId = req.params.id;
    if (!courseId) {
      return res.status(400).json({ error: "Course ID is required" });
    }


    let parsedPrice;
    if (req.body.price !== undefined) {
      parsedPrice = parseFloat(req.body.price);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({
          error: "Invalid price value",
          message: "Price must be a positive number",
        });
      }
    }

    const updateData = {
      name: req.body.name ? req.body.name.trim() : undefined,
      price: parsedPrice,
      category: req.body.category ? req.body.category.trim() : undefined,
      description:
        req.body.description !== undefined
          ? req.body.description.trim()
          : undefined,
    };

    if (req.file) {
      updateData.picture = req.file.filename;
      console.log("New image uploaded:", req.file.filename);
    }

  
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    console.log("Final update data:", updateData);

    const result = await updateCourse(courseId, updateData);

    if (result) {
      console.log("✅ Course updated successfully");
      res.status(200).json({
        message: "Course updated successfully",
        course: result,
      });
    } else {
      console.log("❌ Course not found");
      res.status(404).json({ error: "Course not found" });
    }
  } catch (error) {
    console.error("❌ Error in updateCourseById:", error);
    res.status(500).json({
      error: "Error updating course",
      message: error.message,
    });
  }
}

async function deleteCourseById(req, res) {
  try {
    console.log("=== DELETE COURSE REQUEST ===");
    console.log("Course ID:", req.params.id);

    const courseId = req.params.id;
    if (!courseId) {
      return res.status(400).json({ error: "Course ID is required" });
    }

    const result = await deleteCourse(courseId);

    if (result) {
      console.log(" Course deleted successfully");
      res.status(200).json({
        message: "Course deleted successfully",
        id: courseId,
      });
    } else {
      console.log(" Course not found");
      res.status(404).json({ error: "Course not found" });
    }
  } catch (error) {
    console.error(" Error in deleteCourseById:", error);
    res.status(500).json({
      error: "Error deleting course",
      message: error.message,
    });
  }
}

export {
  fetchAllCourses,
  getCourseById,
  addCourse,
  updateCourseById,
  deleteCourseById,
};
