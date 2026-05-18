import Admin from "../module/admin.js";
import bcrypt from "bcrypt";

async function createAdmin(adminData) {
  try {
    // Hash password before saving
    const hashedPassword = await bcrypt.hash(adminData.password, 10);

    const newAdmin = await Admin.create({
      username: adminData.username,
      email: adminData.email,
      password: hashedPassword,
      role: adminData.role || "admin",
    });
    console.log("Admin created:", newAdmin.toJSON());
    return newAdmin;
  } catch (error) {
    console.error("Error in createAdmin:", error);
    throw new Error(`Error creating admin: ${error.message}`);
  }
}

async function authenticateAdmin(username, password) {
  try {
    const admin = await Admin.findOne({
      where: { username },
    });

    if (!admin) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return null;
    }

    // Return admin without password
    const { password: _, ...adminWithoutPassword } = admin.toJSON();
    return adminWithoutPassword;
  } catch (error) {
    console.error("Error in authenticateAdmin:", error);
    throw new Error(`Error authenticating admin: ${error.message}`);
  }
}

async function getAdminById(id) {
  try {
    const admin = await Admin.findByPk(id, {
      attributes: { exclude: ["password"] },
    });
    return admin;
  } catch (error) {
    console.error("Error in getAdminById:", error);
    throw new Error(`Error getting admin: ${error.message}`);
  }
}

export { createAdmin, authenticateAdmin, getAdminById };
