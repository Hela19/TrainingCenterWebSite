import Course from "../module/course.js";

import { Op } from "sequelize";

async function createCourse(course) {
  try {
    const newCourse = await Course.create({
      name: course.name,
      description: course.description,
      price: course.price,
      category: course.category,
      picture: course.picture,
    });
    console.log("course created", newCourse.toJSON());
    return newCourse;
  } catch (error) {
    console.error("Error in createcourse:", error);
    throw new Error(`Error creating course: ${error.message}`);
  }
}

async function getAllCourses(search) {
  try {
    const course = await Course.findAll({
      where: {
        name: {
          [Op.like]: `%${search || ""}%`,
        },
      },
    });
    return course;
  } catch (error) {
    console.error("Error in getAllcours:", error);
    throw new Error(`Error fetching course: ${error.message}`);
  }
}

async function getCourse(id) {
  try {
    const course = await Course.findByPk(parseInt(id));
    if (!course) {
      throw new Error("cours not found");
    }
    return course;
  } catch (error) {
    console.error("Error in getcours:", error);
    throw new Error(`Error getting cours: ${error.message}`);
  }
}

async function updateCourse(id, updateData) {
  try {
    const course = await Course.findByPk(id);
    if (!course) {
      console.log("cours not found with id:", id);
      return null;
    }

    // Update the course with new data
    course.name = updateData.name || course.name;
    course.price = updateData.price || course.price;
    course.description = updateData.description || course.description;
    course.category = updateData.category || course.category;

    
    if (updateData.picture) {
      course.picture = updateData.picture;
    }

    await course.save();
    console.log("course updated:", course.toJSON());
    return course;
  } catch (error) {
    console.error("Error in updatecourse:", error);
    throw new Error(`Error updating course: ${error.message}`);
  }
}

async function deleteCourse(id) {
  try {
    const course = await Course.findByPk(id);
    if (!course) {
      console.log("course not found with id:", id);
      return null;
    }

    await course.destroy();
    console.log("course deleted with id:", id);
    return true;
  } catch (error) {
    console.error("Error in deletecours:", error);
    throw new Error(`Error deleting course: ${error.message}`);
  }
}

export { createCourse, getAllCourses, updateCourse, deleteCourse, getCourse };
