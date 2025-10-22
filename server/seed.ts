import { db } from "./db";
import { admins, paymentSettings } from "@shared/schema";
import bcrypt from "bcrypt";

async function seed() {
  try {
    console.log("Seeding database...");

    // Check if admin already exists
    const existingAdmins = await db.select().from(admins).limit(1);
    
    if (existingAdmins.length === 0) {
      // Create default admin user
      const hashedPassword = await bcrypt.hash("Admin@2024", 10);
      await db.insert(admins).values({
        username: "Admin@2024",
        password: hashedPassword,
      });
      console.log("✓ Created default admin user (username: Admin@2024, password: Admin@2024)");
    } else {
      console.log("✓ Admin user already exists");
    }

    // Check if payment settings exist
    const existingSettings = await db.select().from(paymentSettings).limit(1);
    
    if (existingSettings.length === 0) {
      // Create default payment settings
      await db.insert(paymentSettings).values({
        upiId: "yourname@upi",
        instructions: "Please complete the payment using the UPI ID or QR code above, then upload a screenshot as proof.",
      });
      console.log("✓ Created default payment settings");
    } else {
      console.log("✓ Payment settings already exist");
    }

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}

seed();
