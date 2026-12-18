const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
    try {

        // Local database for development.
        // Online hosting uses the MONGODB_URI environment variable.
        const mongoURI =
            process.env.MONGODB_URI ||
            (process.env.NODE_ENV !== "production"
                ? "mongodb://127.0.0.1:27017/RideNowDB"
                : null);

        if (!mongoURI) {
            throw new Error("MONGODB_URI environment variable is missing.");
        }

        await mongoose.connect(mongoURI);

        console.log("MongoDB Connected Successfully!");

    } catch (error) {

        console.error(
            "MongoDB Connection Failed:",
            error.message
        );

        throw error;

    }
};

module.exports = connectDB;