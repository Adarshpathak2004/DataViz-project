import mongoose from 'mongoose'

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 5000;

mongoose.connection.on('error', (error) => {
    console.error("MongoDB connection error:", error.message);
});

mongoose.connection.on('disconnected', () => {
    console.warn("MongoDB disconnected");
});

const ConnectDB = async (attempt = 1) => {
    try {
        await mongoose.connect(process.env.MONGO_URL)
        console.log("MongoDB Connected");
    } catch (error) {
        console.error(`MongoDB connection failed (attempt ${attempt}/${MAX_RETRIES}):`, error.message);
        if (attempt < MAX_RETRIES) {
            setTimeout(() => ConnectDB(attempt + 1), RETRY_DELAY_MS);
        } else {
            console.error("MongoDB connection failed after max retries, exiting.");
            process.exit(1);
        }
    }
}

export default ConnectDB;
