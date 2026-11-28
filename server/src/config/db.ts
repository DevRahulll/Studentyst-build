import mongoose from "mongoose";

export const connectToDB = async () => {
    try {
        // if connected already
        if (mongoose.connection.readyState === 1) {
            console.log("Database already connected");
            return;
        }
        const connectionInstance = await mongoose.connect(
            process.env.MONGO_URI!,
        );
        console.log("DB connected ", connectionInstance.connection.host);
    } catch (error: any) {
        console.log(error.message);
        process.exit(1);
    }
};
