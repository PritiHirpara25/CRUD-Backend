import mongoose from "mongoose";
import config from "./config.js";

async function connectDB(){
    await mongoose.connect(config.MONGO_URI as string);
    console.log("Connected to URI");
}

export default connectDB;