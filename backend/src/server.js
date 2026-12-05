import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";
import validateEnv from "./config/env.js";

const PORT = process.env.PORT || 5000;

// Validate environment configuration before starting
validateEnv();

const startServer = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.warn("⚠️  MongoDB connection failed - server will start without database");
    console.warn("   Error:", error.message);
  }

  try {
    const server = app.listen(PORT, () => {
      console.log(`🚀 GUD STUFF API running on port ${PORT}`);
    });

    server.on("error", (error) => {
      console.error("Server error:", error.message);
      process.exit(1);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();