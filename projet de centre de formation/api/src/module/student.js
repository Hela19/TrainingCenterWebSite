import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const Student = sequelize.define("student", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  dateOfBirth: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  phoneNumber: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },
  establishment: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  levelOfStudy: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("active", "inactive", "pending"),
    defaultValue: "pending",
    allowNull: false,
  },
  group: {
    type: DataTypes.STRING,
    allowNull: true,
  },
});

export default Student;
