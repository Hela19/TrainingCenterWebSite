import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import session from "express-session";
import fs from "fs";

// Database connection
import sequelize from "./config/db.js";

// Import models
import Student from "./src/module/student.js";
import Teacher from "./src/module/teacher.js";
import Course from "./src/module/course.js";
import Admin from "./src/module/admin.js";

// Import routes
import studentRoutes from "./src/routes/students-routes.js";
import teacherRoutes from "./src/routes/teacher-routes.js";
import courseRoutes from "./src/routes/course-route.js";
import adminRoutes from "./src/routes/admin-routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "http://localhost:5502",
      "http://127.0.0.1:5502",
      "http://localhost:5500",
      "http://127.0.0.1:5500",
    ],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(
  session({
    secret:
      process.env.SESSION_SECRET || "your-secret-key-change-in-production",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true,
    },
  })
);

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Static file serving
app.use("/static", express.static(path.join(__dirname, "..", "frontend")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/images", express.static(path.join(__dirname, "uploads")));

app.get("/api/test-images", (req, res) => {
  try {
    const uploadsPath = path.join(__dirname, "uploads");
    const files = fs.readdirSync(uploadsPath);
    res.json({
      message: "Images directory contents:",
      files: files,
      uploadPath: uploadsPath,
      totalFiles: files.length,
    });
  } catch (error) {
    res.status(500).json({
      error: "Could not read uploads directory",
      path: path.join(__dirname, "uploads"),
      details: error.message,
    });
  }
});

const serveHTMLFile = (filePath) => (req, res, next) => {
  res.sendFile(filePath, (err) => {
    if (err) {
      console.error(`Error serving ${filePath}:`, err);
      next(err);
    }
  });
};

// Route definitions with file paths
const routes = {
  "/": path.join(__dirname, "..", "frontend", "index.html"),
  "/admin": path.join(__dirname, "..", "frontend", "admin", "admin-login.html"),
  "/admin/dashboard": path.join(
    __dirname,
    "..",
    "frontend",
    "admin",
    "admin-dashboards.html"
  ),
  "/admin/students": path.join(
    __dirname,
    "..",
    "frontend",
    "admin",
    "studentsManagement.html"
  ),
  "/admin/teachers": path.join(
    __dirname,
    "..",
    "frontend",
    "admin",
    "teacherManagement.html"
  ),
  "/admin/courses": path.join(
    __dirname,
    "..",
    "frontend",
    "admin",
    "courseManagement.html"
  ),
  "/student/register": path.join(
    __dirname,
    "..",
    "frontend",
    "registration-student.html"
  ),
  "/teacher/register": path.join(
    __dirname,
    "..",
    "frontend",
    "registration-teacher.html"
  ),
  "/courses": path.join(__dirname, "..", "frontend", "cours.html"),
};

app.use("/api", studentRoutes);
app.use("/api", teacherRoutes);
app.use("/api", courseRoutes);
app.use("/api", adminRoutes);

Object.entries(routes).forEach(([route, filePath]) => {
  app.get(route, serveHTMLFile(filePath));
});

app.use((err, req, res, next) => {
  console.error("Error:", err.stack);

  if (err.code === "ENOENT") {
    return res.status(404).send(`
      <h1>File Not Found</h1>
      <p>The requested file could not be found: ${err.path}</p>
      <p>Please check that the file exists in the correct location.</p>
    `);
  }

  res.status(500).json({ error: "Something went wrong!" });
});

app.use((req, res) => {
  res.status(404).json({
    error: "Route not found",
    url: req.url,
    method: req.method,
  });
});

// Database initialization
async function initializeDatabase() {
  try {
    await sequelize.authenticate();
    console.log(" Database connection established successfully.");

    await sequelize.sync();
    console.log(" All models synchronized successfully.");

    await createDefaultAdmin();
  } catch (error) {
    console.error(" Unable to connect to the database:", error);
    process.exit(1);
  }
}

async function createDefaultAdmin() {
  try {
    const { createAdmin } = await import("./src/sevice/admin-CRUD.js");

    const existingAdmin = await Admin.findOne({ where: { username: "admin" } });
    if (!existingAdmin) {
      await createAdmin({
        username: "admin",
        email: "admin@example.com",
        password: "admin123",
        role: "super_admin",
      });
      console.log(
        " Default admin created (username: admin, password: admin123)"
      );
    } else {
      console.log(" Default admin already exists");
    }
  } catch (error) {
    console.log(" Error with admin creation:", error.message);
  }
}

async function startServer() {
  await initializeDatabase();

  app.listen(PORT, () => {
    console.log(` Server running on http://localhost:${PORT}`);
    console.log(` Admin Login: http://localhost:${PORT}/admin`);
    console.log(` Admin Dashboard: http://localhost:${PORT}/admin/dashboard`);
    console.log(
      ` Student Registration: http://localhost:${PORT}/student/register`
    );
    console.log(
      ` Teacher Registration: http://localhost:${PORT}/teacher/register`
    );
    console.log(` Courses: http://localhost:${PORT}/courses`);
    console.log(
      ` Images served at: http://localhost:${PORT}/api/images/[filename]`
    );
    console.log(
      ` Test images endpoint: http://localhost:${PORT}/api/test-images`
    );
    console.log("=".repeat(60));
  });
}

startServer().catch(console.error);

// shutdown
process.on("SIGINT", async () => {
  console.log("\nshutting down...");
  await sequelize.close();
  console.log(" Database connection closed.");
  process.exit(0);
});

export default app;
