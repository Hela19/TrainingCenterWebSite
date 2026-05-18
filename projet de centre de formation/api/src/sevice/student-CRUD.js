import Student from "../module/student.js";
import { Op } from "sequelize";
import bcrypt from "bcrypt";

async function createStudent(studentData) {
  try {
    const hashedPassword = await bcrypt.hash(studentData.password, 10);

    const newStudent = await Student.create({
      name: studentData.name,
      dateOfBirth: studentData.dateOfBirth,
      phoneNumber: studentData.phoneNumber,
      password: hashedPassword,
      email: studentData.email,
      establishment: studentData.establishment,
      levelOfStudy: studentData.levelOfStudy,
      status: studentData.status || "pending",
      group: studentData.group || null,
    });
    console.log("Student created:", newStudent.toJSON());
    return newStudent;
  } catch (error) {
    console.error("Error in createStudent:", error);
    throw new Error(`Error creating student: ${error.message}`);
  }
}

async function getAllStudents(search, status) {
  try {
    const whereClause = {};

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { establishment: { [Op.like]: `%${search}%` } },
      ];
    }

    if (status) {
      whereClause.status = status;
    }

    const students = await Student.findAll({
      where: whereClause,
      attributes: { exclude: ["password"] },
      order: [["createdAt", "DESC"]],
    });
    return students;
  } catch (error) {
    console.error("Error in getAllStudents:", error);
    throw new Error(`Error fetching students: ${error.message}`);
  }
}

async function getStudent(id) {
  try {
    const student = await Student.findByPk(parseInt(id), {
      attributes: { exclude: ["password"] },
    });
    if (!student) {
      throw new Error("Student not found");
    }
    return student;
  } catch (error) {
    console.error("Error in getStudent:", error);
    throw new Error(`Error getting student: ${error.message}`);
  }
}

async function updateStudent(id, updateData) {
  try {
    const student = await Student.findByPk(id);
    if (!student) {
      console.log("Student not found with id:", id);
      return null;
    }

    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    Object.keys(updateData).forEach((key) => {
      if (updateData[key] !== undefined && updateData[key] !== null) {
        student[key] = updateData[key];
      }
    });

    await student.save();
    console.log("Student updated:", student.toJSON());

    const { password, ...studentWithoutPassword } = student.toJSON();
    return studentWithoutPassword;
  } catch (error) {
    console.error("Error in updateStudent:", error);
    throw new Error(`Error updating student: ${error.message}`);
  }
}

async function deleteStudent(id) {
  try {
    const student = await Student.findByPk(id);
    if (!student) {
      console.log("Student not found with id:", id);
      return null;
    }

    await student.destroy();
    console.log("Student deleted with id:", id);
    return true;
  } catch (error) {
    console.error("Error in deleteStudent:", error);
    throw new Error(`Error deleting student: ${error.message}`);
  }
}

async function authenticateStudent(email, password) {
  try {
    const student = await Student.findOne({ where: { email } });
    if (!student) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, student.password);
    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...studentWithoutPassword } = student.toJSON();
    return studentWithoutPassword;
  } catch (error) {
    console.error("Error in authenticateStudent:", error);
    throw new Error(`Error authenticating student: ${error.message}`);
  }
}

export {
  createStudent,
  getAllStudents,
  updateStudent,
  deleteStudent,
  getStudent,
  authenticateStudent,
};
