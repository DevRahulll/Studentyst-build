import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
    user?: {
        id: string;
        role: "student" | "instructor" | "admin";
    };
}

export const requireAuth = (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
): void => {
    //get token from cookie
    //check using secret key
    // pass payload to the next endpoint
    const token = req.cookies?.token;

    if (!token) {
        res.status(401).json({ message: "Authentication required" });
    }
    try {
        const decode = jwt.verify(
            token,
            process.env.JWT_SECRET || "fallback_secret",
        ) as {
            id: string;
            role: "student" | "instructor" | "admin";
        };

        req.user = decode;
        next();
    } catch (error) {
        res.status(401).json({ message: "Invalid or expired session token" });
    }
};

export const requireInstructor = (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
): void => {
    try {
        if (
            !req.user ||
            (req.user.role !== "instructor" && req.user.role !== "admin")
        ) {
            res.status(403).json({ message: "Instructor access required" });
            return;
        }
        next();
    } catch {
        res.status(401).json({ message: "Invalid or expired session token" });
    }
};

export const softAuth = (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
): void => {
    const token = req.cookies?.token;

    if (!token) {
        res.status(401).json({ message: "Authentication required" });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET_KEY || "fallback_secret",
        ) as {
            id: string;
            role: "student" | "instructor" | "admin";
        };
        req.user = decoded;
    } catch {
        //ignore invalid token for softAuth
    }

    next();
};
