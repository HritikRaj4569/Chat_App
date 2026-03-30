import mongoose from "mongoose";
import dotenv from "dotenv"

dotenv.config()
const mongo_uri=process.env.MONGO_URI||"";
const connectB=async()=>{
    try {
        await mongoose.connect(mongo_uri);
        console.log("Connected to MongoDB");
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
    }
} 

export default connectB;