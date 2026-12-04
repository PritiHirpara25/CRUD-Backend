import mongoose from "mongoose";
import dotenv from 'dotenv';

dotenv.config();

const MONGO_URL = process.env.MONGO_URL;

export function connectDB() {
    if (!MONGO_URL) {
        throw new Error("MONGO_URL is not defined in .env file");
    }

    mongoose.connect(MONGO_URL)
        .then(async () => console.log("Database connected"));
}
