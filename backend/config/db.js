import mongoose from "mongoose";

const connectDB = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing. Add it to the backend .env file.");
        }

        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 15000,
        });
        console.log("YEEEEEE 🥳 MONGO connected...!");
    } catch (error) {
        console.error("MongoDB connection failed:");
        console.error(error instanceof Error ? error.message : error);

        if (error?.reason?.servers) {
            for (const [host, server] of error.reason.servers) {
                console.error(`${host}: ${server.error?.message || server.type || "Unknown server error"}`);
            }
        }

        process.exit(1);
    }
};

export default connectDB;