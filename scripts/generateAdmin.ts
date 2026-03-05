import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

// Load environment variables from .env
dotenv.config();

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "your_super_secret_jwt_key_here";

async function generateAdmin() {
  const adminData = {
    name: "Admin",
    email: "admin@example.com",
    password: "Admin#Disaster2026!",
    role: "ADMIN" as const,
  };

  try {
    console.log("Checking if admin already exists...");
    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminData.email },
    });

    let admin;

    if (existingAdmin) {
      console.log("Admin user already exists. Updating password...");
      const hashedPassword = await bcrypt.hash(adminData.password, 10);
      admin = await prisma.user.update({
        where: { email: adminData.email },
        data: {
          password: hashedPassword,
          role: "ADMIN",
        },
      });
    } else {
      console.log("Creating new admin user...");
      const hashedPassword = await bcrypt.hash(adminData.password, 10);
      admin = await prisma.user.create({
        data: {
          name: adminData.name,
          email: adminData.email,
          password: hashedPassword,
          role: "ADMIN",
        },
      });
    }

    console.log("Admin user handled successfully.");

    // Generate JWT
    const payload = {
      userId: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });

    console.log("\n" + "=".repeat(50));
    console.log("JWT ADMIN TOKEN:");
    console.log(token);
    console.log("=".repeat(50) + "\n");

  } catch (error) {
    console.error("Error generating admin:", error);
  } finally {
    await prisma.$disconnect();
  }
}

generateAdmin();
