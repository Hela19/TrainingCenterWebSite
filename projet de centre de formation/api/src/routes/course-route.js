import {
  fetchAllCourses,
  getCourseById,
  addCourse,
  updateCourseById,
  deleteCourseById,
} from "../controller/course-controller.js";
import { requireAdminAuth } from "../controller/admin-controller.js";
import express from "express";
import fileUpload from "../middleware/multer-course.js";

const router = express.Router();

// Public routes students and teachers can view courses
router.get("/courses", fetchAllCourses);
router.get("/courses/:id", getCourseById);

// Admin protected routes
router.post("/courses", requireAdminAuth, fileUpload, addCourse);
router.put("/courses/:id", requireAdminAuth, fileUpload, updateCourseById);
router.delete("/courses/:id", requireAdminAuth, deleteCourseById);

export default router;
