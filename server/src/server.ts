import "dotenv/config";
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { connectToDB } from "./config/db.js";
import authRouter from "./routes/auth.routes.js";

const app = express();
const port = process.env.PORT || 3000;

const allowedOrigins = process.env.CLIENT_URL || "http://localhost:3000";

connectToDB();

//middlewares;
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(cookieParser());
app.use(morgan("dev"));

app.get("/health", (_req: Request, res: Response) => {
    res.status(200).json({
        success: true,
        message: "OK",
    });
});

app.use("/api/auth", authRouter);

//error handler
app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
    console.log(err.message);
    const message = err.message || "internal server error";

    res.status(err.statusCode || 500).json({ message });
});

app.listen(port, () => {
    console.log("Server is running ");
});
