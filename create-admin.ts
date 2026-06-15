import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

async function run() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("❌ MONGODB_URI is not set in environment variables!");
    process.exit(1);
  }

  try {
    console.log("🔄 Connecting to MongoDB Atlas...");
    await mongoose.connect(mongoUri);
    console.log("✅ Database connected successfully.");

    const email = "admin@masalaflix.com";
    const password = "admin123";
    const role = "admin";

    // Hash password with bcrypt
    console.log("🔑 Hashing password with bcrypt...");
    const hashedPassword = await bcrypt.hash(password, 10);

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error("Mongoose connection DB is undefined");
    }

    const usersCollection = db.collection("users");

    // Check if user already exists
    const existingUser = await usersCollection.findOne({ email });
    if (existingUser) {
      console.log(`👤 Admin user ${email} already exists inside active Atlas. Updating...`);
      await usersCollection.updateOne(
        { email },
        { 
          $set: { 
            password: hashedPassword,
            role: role,
            updatedAt: new Date()
          } 
        }
      );
      console.log("Admin user updated");
    } else {
      console.log(`👤 Admin user ${email} not found. Inserting new user...`);
      await usersCollection.insertOne({
        name: "Admin",
        email,
        password: hashedPassword,
        role,
        createdAt: new Date()
      });
      console.log("Admin user created");
    }
  } catch (error: any) {
    console.error("❌ Operation failed:", error.message || error);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Database disconnected.");
  }
}

run();
