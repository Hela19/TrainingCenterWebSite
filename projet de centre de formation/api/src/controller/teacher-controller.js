import {
  getAllTeachers,
  getTeacher,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  authenticateTeacher,
} from "../sevice/teacher-CRUD.js";

async function fetchAllTeachers(req, res) {
  try {
    console.log("Fetching all teachers...");
    const search = req.query.search;
    const teachers = await getAllTeachers(search);
    console.log(`Found ${teachers.length} teachers`);
    res.status(200).json(teachers);
  } catch (error) {
    console.error("Error in fetchAllTeachers:", error);
    res.status(500).json({
      error: "Error fetching teachers",
      message: error.message,
    });
  }
}

async function getTeacherById(req, res) {
  try {
    console.log("Fetching teacher with ID:", req.params.id);
    const teacher = await getTeacher(req.params.id);
    if (!teacher) {
      return res.status(404).json({ error: "Teacher not found" });
    }
    console.log("Teacher found:", teacher.name);
    res.status(200).json(teacher);
  } catch (error) {
    console.error("Error in getTeacherById:", error);
    res.status(500).json({
      error: "Error finding teacher",
      message: error.message,
    });
  }
}

async function addTeacher(req, res) {
  try {
    console.log("=== ADD TEACHER REQUEST ===");
    console.log("Request body:", req.body);

    // Validate required fields
    const {
      name,
      phoneNumber,
      email,
      professionalStatus,
      password,
      dateOfBirth,
    } = req.body;

    if (
      !name ||
      !phoneNumber ||
      !email ||
      !professionalStatus ||
      !password ||
      !dateOfBirth
    ) {
      console.log("Missing required fields");
      return res.status(400).json({
        error: "Missing required fields",
        required: [
          "name",
          "phoneNumber",
          "email",
          "professionalStatus",
          "password",
          "dateOfBirth",
        ],
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: "Invalid email format",
      });
    }

    const teacherData = {
      name: name.trim(),
      phoneNumber: phoneNumber.trim(),
      email: email.trim().toLowerCase(),
      professionalStatus: professionalStatus.trim(),
      password: password,
      dateOfBirth: new Date(dateOfBirth),
    };

    console.log("Creating teacher with data:", {
      ...teacherData,
      password: "[HIDDEN]",
    });
    const teacher = await createTeacher(teacherData);
    console.log("Teacher created successfully:", teacher.id);

    res.status(201).json(teacher);
  } catch (error) {
    console.error("Error in addTeacher:", error);
    if (error.message.includes("email must be unique")) {
      return res.status(400).json({
        error: "Email already exists",
        message: "A teacher with this email already exists",
      });
    }
    res.status(500).json({
      error: "Error creating teacher",
      message: error.message,
    });
  }
}

async function updateTeacherById(req, res) {
  try {
    console.log("=== UPDATE TEACHER REQUEST ===");
    console.log("Teacher ID:", req.params.id);
    console.log("Update data:", req.body);

    const teacherId = req.params.id;
    if (!teacherId) {
      return res.status(400).json({ error: "Teacher ID is required" });
    }

    // Validate email format if provided
    if (req.body.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(req.body.email)) {
        return res.status(400).json({
          error: "Invalid email format",
        });
      }
    }

    const updateData = {};

    // Only include fields that are provided
    if (req.body.name) updateData.name = req.body.name.trim();
    if (req.body.phoneNumber)
      updateData.phoneNumber = req.body.phoneNumber.trim();
    if (req.body.email) updateData.email = req.body.email.trim().toLowerCase();
    if (req.body.professionalStatus)
      updateData.professionalStatus = req.body.professionalStatus.trim();
    if (req.body.password) updateData.password = req.body.password;
    if (req.body.dateOfBirth)
      updateData.dateOfBirth = new Date(req.body.dateOfBirth);

    console.log("Final update data:", {
      ...updateData,
      password: updateData.password ? "[HIDDEN]" : undefined,
    });

    const result = await updateTeacher(teacherId, updateData);

    if (result) {
      console.log(" Teacher updated successfully");
      res.status(200).json({
        message: "Teacher updated successfully",
        teacher: result,
      });
    } else {
      console.log(" Teacher not found");
      res.status(404).json({ error: "Teacher not found" });
    }
  } catch (error) {
    console.error(" Error in updateTeacherById:", error);
    if (error.message.includes("email must be unique")) {
      return res.status(400).json({
        error: "Email already exists",
        message: "A teacher with this email already exists",
      });
    }
    res.status(500).json({
      error: "Error updating teacher",
      message: error.message,
    });
  }
}

async function deleteTeacherById(req, res) {
  try {
    console.log("=== DELETE TEACHER REQUEST ===");
    console.log("Teacher ID:", req.params.id);

    const teacherId = req.params.id;
    if (!teacherId) {
      return res.status(400).json({ error: "Teacher ID is required" });
    }

    const result = await deleteTeacher(teacherId);

    if (result) {
      console.log(" Teacher deleted successfully");
      res.status(200).json({
        message: "Teacher deleted successfully",
        id: teacherId,
      });
    } else {
      console.log(" Teacher not found");
      res.status(404).json({ error: "Teacher not found" });
    }
  } catch (error) {
    console.error(" Error in deleteTeacherById:", error);
    res.status(500).json({
      error: "Error deleting teacher",
      message: error.message,
    });
  }
}

async function loginTeacher(req, res) {
  try {
    console.log("=== TEACHER LOGIN REQUEST ===");
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required",
      });
    }

    const teacher = await authenticateTeacher(email, password);

    if (!teacher) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    console.log(" Teacher authenticated successfully:", teacher.email);
    res.status(200).json({
      message: "Login successful",
      teacher: teacher,
    });
  } catch (error) {
    console.error("❌ Error in loginTeacher:", error);
    res.status(500).json({
      error: "Error during login",
      message: error.message,
    });
  }
}

export {
  fetchAllTeachers,
  getTeacherById,
  addTeacher,
  updateTeacherById,
  deleteTeacherById,
  loginTeacher,
};
