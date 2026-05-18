import {
  fetchAllStudents,
  getStudentById,
  addStudent,
  updateStudentById,
  deleteStudentById,
  loginStudent,
} from "../controller/student-controller.js";
import { requireAdminAuth } from "../controller/admin-controller.js";
import express from "express";

const router = express.Router();

// Public routes for student registration and login
router.post("/students/register", addStudent);
router.post("/students/login", loginStudent);

// Admin protected routes
router.get("/students", requireAdminAuth, fetchAllStudents);
router.get("/students/:id", requireAdminAuth, getStudentById);
router.put("/students/:id", requireAdminAuth, updateStudentById);
router.delete("/students/:id", requireAdminAuth, deleteStudentById);

export default router;
