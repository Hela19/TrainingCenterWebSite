import { authenticateAdmin, getAdminById } from "../sevice/admin-CRUD.js";
import { getAllStudents } from "../sevice/student-CRUD.js";
import { getAllTeachers } from "../sevice/teacher-CRUD.js";
import { getAllCourses } from "../sevice/course-CRUD.js";
import Admin from "../module/admin.js";

async function loginAdmin(req, res) {
  try {
    console.log("=== ADMIN LOGIN REQUEST ===");
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        error: "Username and password are required",
      });
    }

    const admin = await authenticateAdmin(username, password);

    if (!admin) {
      return res.status(401).json({
        error: "Invalid username or password",
      });
    }

    console.log("✅ Admin authenticated successfully:", admin.username);

    // Store admin ID in session 
    req.session.adminId = admin.id;

    res.status(200).json({
      message: "Login successful",
      admin: admin,
    });
  } catch (error) {
    console.error("❌ Error in loginAdmin:", error);
    res.status(500).json({
      error: "Error during login",
      message: error.message,
    });
  }
}

async function getDashboardStats(req, res) {
  try {
    console.log("=== DASHBOARD STATS REQUEST ===");

    // Get counts for dashboard
    const [students, teachers, courses] = await Promise.all([
      getAllStudents(),
      getAllTeachers(),
      getAllCourses(),
    ]);

    const stats = {
      totalStudents: students.length,
      totalTeachers: teachers.length,
      totalCourses: courses.length,
      activeStudents: students.filter((s) => s.status === "active").length,
      pendingStudents: students.filter((s) => s.status === "pending").length,
      inactiveStudents: students.filter((s) => s.status === "inactive").length,
    };

    console.log("Dashboard stats:", stats);
    res.status(200).json(stats);
  } catch (error) {
    console.error("❌ Error in getDashboardStats:", error);
    res.status(500).json({
      error: "Error fetching dashboard statistics",
      message: error.message,
    });
  }
}

async function logoutAdmin(req, res) {
  try {
    // Destroy session properly
    req.session.destroy((err) => {
      if (err) {
        console.error("Session destruction error:", err);
        return res.status(500).json({
          error: "Error during logout",
          message: err.message,
        });
      }
      console.log("✅ Admin logged out successfully");
      res.status(200).json({
        message: "Logout successful",
      });
    });
  } catch (error) {
    console.error("❌ Error in logoutAdmin:", error);
    res.status(500).json({
      error: "Error during logout",
      message: error.message,
    });
  }
}


async function requireAdminAuth(req, res, next) {
  try {

    if (req.session && req.session.adminId) {
      const admin = await Admin.findByPk(req.session.adminId);
      if (admin) {
        req.admin = admin;
        return next();
      }
    }
    console.log("❌ Unauthorized admin access attempt");
    return res.status(401).json({
      error: "Admin authentication required",
    });
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(500).json({ error: "Authentication error" });
  }
}

export { loginAdmin, getDashboardStats, logoutAdmin, requireAdminAuth };
