import express from "express";
import {
  fetchAllTeachers,
  getTeacherById,
  addTeacher,
  updateTeacherById,
  deleteTeacherById,
  loginTeacher,
} from "../controller/teacher-controller.js";

const router = express.Router();

// Get all teachers 
router.get("/teachers", fetchAllTeachers);

// Get teacher by ID
router.get("/teachers/:id", getTeacherById);

// Teacher registration 
router.post("/teachers/register", addTeacher);

// Teacher login
router.post("/teachers/login", loginTeacher);

// Add teacher (admin only )
router.post("/teachers", addTeacher);

// Update teacher
router.put("/teachers/:id", updateTeacherById);

// Delete teacher
router.delete("/teachers/:id", deleteTeacherById);

export default router;
