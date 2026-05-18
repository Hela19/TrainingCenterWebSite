import express from "express";
import bcrypt from "bcrypt";
import { Op } from "sequelize"; 


import Admin from "../module/admin.js";
import Student from "../module/student.js";
import Teacher from "../module/teacher.js";
import Course from "../module/course.js";

const router = express.Router();

// Admin middleware to check authentication
const requireAdminAuth = async (req, res, next) => {
  try {
    if (req.session && req.session.adminId) {
      const admin = await Admin.findByPk(req.session.adminId);
      if (admin) {
        req.admin = admin;
        return next();
      }
    }
    console.log(" Unauthorized admin access attempt");
    return res
      .status(401)
      .json({ error: "Unauthorized access - Admin login required" });
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(500).json({ error: "Authentication error" });
  }
};

// Test route to verify admin routes are working
router.get("/admin/test", (req, res) => {
  res.json({
    message: "Admin routes are working!",
    timestamp: new Date().toISOString(),
  });
});

// Admin login route
router.post("/admin/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    console.log("🔐 Login attempt for username:", username);

    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Username and password are required" });
    }

    // Find admin by username
    const admin = await Admin.findOne({ where: { username } });

    if (!admin) {
      console.log(" Admin not found for username:", username);
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, admin.password);

    if (!isValidPassword) {
      console.log(" Invalid password for username:", username);
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Store admin ID in session
    req.session.adminId = admin.id;

    console.log(" Admin login successful:", username);

    // Return admin info (without password)
    const adminData = {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
    };

    res.json({
      message: "Login successful",
      admin: adminData,
    });
  } catch (error) {
    console.error(" Login error:", error);
    res.status(500).json({ error: "Internal server error during login" });
  }
});

// Admin logout route
router.post("/admin/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).json({ error: "Could not log out" });
    }
    console.log(" Admin logged out successfully");
    res.json({ message: "Logged out successfully" });
  });
});

// Dashboard stats route
router.get("/admin/dashboard", requireAdminAuth, async (req, res) => {
  try {
    console.log("📊 Dashboard stats requested by admin:", req.admin.username);

    // Get counts for dashboard
    const totalStudents = await Student.count();
    const totalTeachers = await Teacher.count();
    const totalCourses = await Course.count();

    // Get students by status (if you have a status field, otherwise use defaults)
    let activeStudents = 0;
    let pendingStudents = 0;

    try {
      activeStudents = await Student.count({
        where: { status: "active" },
      });
    } catch (error) {
      console.log("ℹ️  Status field not found, using default values");
      activeStudents = Math.floor(totalStudents * 0.7); // 70% active by default
    }

    try {
      pendingStudents = await Student.count({
        where: { status: "pending" },
      });
    } catch (error) {
      pendingStudents = Math.floor(totalStudents * 0.2); // 20% pending by default
    }

    // Calculate inactive students
    const inactiveStudents = Math.max(
      0,
      totalStudents - activeStudents - pendingStudents
    );

    const stats = {
      totalStudents,
      totalTeachers,
      totalCourses,
      activeStudents,
      pendingStudents,
      inactiveStudents,
    };

    console.log("📊 Dashboard stats:", stats);
    res.json(stats);
  } catch (error) {
    console.error(" Dashboard stats error:", error);
    res.status(500).json({ error: "Could not fetch dashboard statistics" });
  }
});

// Get all students (for admin management)
router.get("/admin/students", requireAdminAuth, async (req, res) => {
  try {
    const students = await Student.findAll({
      attributes: { exclude: ["password"] }, 
    });
    res.json(students);
  } catch (error) {
    console.error("Error fetching students:", error);
    res.status(500).json({ error: "Could not fetch students" });
  }
});

// Get all teachers (for admin management)
router.get("/admin/teachers", requireAdminAuth, async (req, res) => {
  try {
    const teachers = await Teacher.findAll({
      attributes: { exclude: ["password"] }, 
    });
    res.json(teachers);
  } catch (error) {
    console.error("Error fetching teachers:", error);
    res.status(500).json({ error: "Could not fetch teachers" });
  }
});

// Get all courses (for admin management)
router.get("/admin/courses", requireAdminAuth, async (req, res) => {
  try {
    const courses = await Course.findAll();
    res.json(courses);
  } catch (error) {
    console.error("Error fetching courses:", error);
    res.status(500).json({ error: "Could not fetch courses" });
  }
});

// Change password route 
router.post("/admin/change-password", requireAdminAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ error: "Current and new passwords are required" });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ error: "New password must be at least 6 characters long" });
    }

    const admin = await Admin.findByPk(req.admin.id);

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      admin.password
    );
    if (!isCurrentPasswordValid) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }

    // Hash new password
    const saltRounds = 10;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

   
    await admin.update({ password: hashedNewPassword });

    console.log(" Admin password changed successfully:", admin.username);
    res.json({ message: "Password changed successfully" });
  } catch (error) {
    console.error(" Change password error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Emergency password reset 
router.post("/admin/forgot-password", async (req, res) => {
  try {
    const { username, email } = req.body;

    if (!username || !email) {
      return res.status(400).json({ error: "Username and email are required" });
    }

    const admin = await Admin.findOne({
      where: { username, email },
    });

    if (!admin) {
      return res
        .status(404)
        .json({ error: "Admin not found with these credentials" });
    }

    // Generate reset token
    const resetToken =
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15);
    const resetExpires = new Date(Date.now() + 3600000); // 1 hour

    await admin.update({
      resetToken: resetToken,
      resetTokenExpires: resetExpires,
    });

    console.log("🔑 Password reset token generated for:", username);
    console.log("Reset token:", resetToken);
    console.log("Expires at:", resetExpires);

    res.json({
      message: "Reset token generated",
      resetToken: resetToken, 
      expiresAt: resetExpires,
    });
  } catch (error) {
    console.error(" Forgot password error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Reset password with token
router.post("/admin/reset-password", async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;

    if (!resetToken || !newPassword) {
      return res
        .status(400)
        .json({ error: "Reset token and new password are required" });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ error: "Password must be at least 6 characters long" });
    }

    const admin = await Admin.findOne({
      where: {
        resetToken: resetToken,
        resetTokenExpires: {
          [Op.gt]: new Date(),
        },
      },
    });

    if (!admin) {
      return res.status(400).json({ error: "Invalid or expired reset token" });
    }

    // Hash new password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password and clear reset token
    await admin.update({
      password: hashedPassword,
      resetToken: null,
      resetTokenExpires: null,
    });

    console.log(" Password reset successfully for:", admin.username);
    res.json({ message: "Password reset successfully" });
  } catch (error) {
    console.error(" Reset password error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
