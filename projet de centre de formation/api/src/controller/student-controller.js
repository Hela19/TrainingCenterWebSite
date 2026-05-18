import {
  getAllStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  authenticateStudent,
} from "../sevice/student-CRUD.js";

async function fetchAllStudents(req, res) {
  try {
    console.log("Fetching all students...");
    const search = req.query.search;
    const status = req.query.status;
    const students = await getAllStudents(search, status);
    console.log(`Found ${students.length} students`);
    res.status(200).json(students);
  } catch (error) {
    console.error("Error in fetchAllStudents:", error);
    res.status(500).json({
      error: "Error fetching students",
      message: error.message,
    });
  }
}

async function getStudentById(req, res) {
  try {
    console.log("Fetching student with ID:", req.params.id);
    const student = await getStudent(req.params.id);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }
    console.log("Student found:", student.name);
    res.status(200).json(student);
  } catch (error) {
    console.error("Error in getStudentById:", error);
    res.status(500).json({
      error: "Error finding student",
      message: error.message,
    });
  }
}

async function addStudent(req, res) {
  try {
    console.log("=== ADD STUDENT REQUEST ===");
    console.log("Request body:", req.body);

    // Validate required fields
    const {
      name,
      dateOfBirth,
      phoneNumber,
      password,
      email,
      establishment,
      levelOfStudy,
    } = req.body;

    if (
      !name ||
      !dateOfBirth ||
      !phoneNumber ||
      !password ||
      !email ||
      !establishment ||
      !levelOfStudy
    ) {
      console.log("Missing required fields");
      return res.status(400).json({
        error: "Missing required fields",
        required: [
          "name",
          "dateOfBirth",
          "phoneNumber",
          "password",
          "email",
          "establishment",
          "levelOfStudy",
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

    const studentData = {
      name: name.trim(),
      dateOfBirth: new Date(dateOfBirth),
      phoneNumber: phoneNumber.trim(),
      password: password,
      email: email.trim().toLowerCase(),
      establishment: establishment.trim(),
      levelOfStudy: levelOfStudy.trim(),
      status: req.body.status || "pending",
      group: req.body.group || null,
    };

    console.log("Creating student with data:", {
      ...studentData,
      password: "[HIDDEN]",
    });
    const student = await createStudent(studentData);
    console.log("Student created successfully:", student.id);

    res.status(201).json(student);
  } catch (error) {
    console.error("Error in addStudent:", error);
    if (error.message.includes("email must be unique")) {
      return res.status(400).json({
        error: "Email already exists",
        message: "A student with this email already exists",
      });
    }
    res.status(500).json({
      error: "Error creating student",
      message: error.message,
    });
  }
}

async function updateStudentById(req, res) {
  try {
    console.log("=== UPDATE STUDENT REQUEST ===");
    console.log("Student ID:", req.params.id);
    console.log("Update data:", req.body);

    const studentId = req.params.id;
    if (!studentId) {
      return res.status(400).json({ error: "Student ID is required" });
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
    if (req.body.dateOfBirth)
      updateData.dateOfBirth = new Date(req.body.dateOfBirth);
    if (req.body.phoneNumber)
      updateData.phoneNumber = req.body.phoneNumber.trim();
    if (req.body.password) updateData.password = req.body.password;
    if (req.body.email) updateData.email = req.body.email.trim().toLowerCase();
    if (req.body.establishment)
      updateData.establishment = req.body.establishment.trim();
    if (req.body.levelOfStudy)
      updateData.levelOfStudy = req.body.levelOfStudy.trim();
    if (req.body.status) updateData.status = req.body.status;
    if (req.body.group !== undefined) updateData.group = req.body.group;

    console.log("Final update data:", {
      ...updateData,
      password: updateData.password ? "[HIDDEN]" : undefined,
    });

    const result = await updateStudent(studentId, updateData);

    if (result) {
      console.log(" Student updated successfully");
      res.status(200).json({
        message: "Student updated successfully",
        student: result,
      });
    } else {
      console.log(" Student not found");
      res.status(404).json({ error: "Student not found" });
    }
  } catch (error) {
    console.error(" Error in updateStudentById:", error);
    if (error.message.includes("email must be unique")) {
      return res.status(400).json({
        error: "Email already exists",
        message: "A student with this email already exists",
      });
    }
    res.status(500).json({
      error: "Error updating student",
      message: error.message,
    });
  }
}

async function deleteStudentById(req, res) {
  try {
    console.log("=== DELETE STUDENT REQUEST ===");
    console.log("Student ID:", req.params.id);

    const studentId = req.params.id;
    if (!studentId) {
      return res.status(400).json({ error: "Student ID is required" });
    }

    const result = await deleteStudent(studentId);

    if (result) {
      console.log(" Student deleted successfully");
      res.status(200).json({
        message: "Student deleted successfully",
        id: studentId,
      });
    } else {
      console.log(" Student not found");
      res.status(404).json({ error: "Student not found" });
    }
  } catch (error) {
    console.error(" Error in deleteStudentById:", error);
    res.status(500).json({
      error: "Error deleting student",
      message: error.message,
    });
  }
}

async function loginStudent(req, res) {
  try {
    console.log("=== STUDENT LOGIN REQUEST ===");
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required",
      });
    }

    const student = await authenticateStudent(email, password);

    if (!student) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    console.log(" Student authenticated successfully:", student.email);
    res.status(200).json({
      message: "Login successful",
      student: student,
    });
  } catch (error) {
    console.error(" Error in loginStudent:", error);
    res.status(500).json({
      error: "Error during login",
      message: error.message,
    });
  }
}

export {
  fetchAllStudents,
  getStudentById,
  addStudent,
  updateStudentById,
  deleteStudentById,
  loginStudent,
};
