import mongoose from "mongoose";
import { config } from "./config.js"

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.MONGO_URI);
    console.log(`Mongo Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Mongo Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
