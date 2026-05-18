import Teacher from "../module/teacher.js";
import { Op } from "sequelize";
import bcrypt from "bcrypt";

async function createTeacher(teacherData) {
  try {
    const hashedPassword = await bcrypt.hash(teacherData.password, 10);

    const newTeacher = await Teacher.create({
      name: teacherData.name,
      phoneNumber: teacherData.phoneNumber,
      email: teacherData.email,
      professionalStatus: teacherData.professionalStatus,
      password: hashedPassword,
      dateOfBirth: teacherData.dateOfBirth,
    });
    console.log("Teacher created:", newTeacher.toJSON());
    return newTeacher;
  } catch (error) {
    console.error("Error in createTeacher:", error);
    throw new Error(`Error creating teacher: ${error.message}`);
  }
}

async function getAllTeachers(search) {
  try {
    const whereClause = {};

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
        { professionalStatus: { [Op.like]: `%${search}%` } },
      ];
    }

    const teachers = await Teacher.findAll({
      where: whereClause,
      attributes: { exclude: ["password"] },
      order: [["createdAt", "DESC"]],
    });
    return teachers;
  } catch (error) {
    console.error("Error in getAllTeachers:", error);
    throw new Error(`Error fetching teachers: ${error.message}`);
  }
}

async function getTeacher(id) {
  try {
    const teacher = await Teacher.findByPk(parseInt(id), {
      attributes: { exclude: ["password"] },
    });
    if (!teacher) {
      throw new Error("Teacher not found");
    }
    return teacher;
  } catch (error) {
    console.error("Error in getTeacher:", error);
    throw new Error(`Error getting teacher: ${error.message}`);
  }
}

async function updateTeacher(id, updateData) {
  try {
    const teacher = await Teacher.findByPk(id);
    if (!teacher) {
      console.log("Teacher not found with id:", id);
      return null;
    }

    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    Object.keys(updateData).forEach((key) => {
      if (updateData[key] !== undefined && updateData[key] !== null) {
        teacher[key] = updateData[key];
      }
    });

    await teacher.save();
    console.log("Teacher updated:", teacher.toJSON());

    const { password, ...teacherWithoutPassword } = teacher.toJSON();
    return teacherWithoutPassword;
  } catch (error) {
    console.error("Error in updateTeacher:", error);
    throw new Error(`Error updating teacher: ${error.message}`);
  }
}

async function deleteTeacher(id) {
  try {
    const teacher = await Teacher.findByPk(id);
    if (!teacher) {
      console.log("Teacher not found with id:", id);
      return null;
    }

    await teacher.destroy();
    console.log("Teacher deleted with id:", id);
    return true;
  } catch (error) {
    console.error("Error in deleteTeacher:", error);
    throw new Error(`Error deleting teacher: ${error.message}`);
  }
}

async function authenticateTeacher(email, password) {
  try {
    const teacher = await Teacher.findOne({ where: { email } });
    if (!teacher) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, teacher.password);
    if (!isPasswordValid) {
      return null;
    }

    const { password: _, ...teacherWithoutPassword } = teacher.toJSON();
    return teacherWithoutPassword;
  } catch (error) {
    console.error("Error in authenticateTeacher:", error);
    throw new Error(`Error authenticating teacher: ${error.message}`);
  }
}

export {
  createTeacher,
  getAllTeachers,
  updateTeacher,
  deleteTeacher,
  getTeacher,
  authenticateTeacher,
};
