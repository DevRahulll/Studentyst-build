import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/auth.middlewares.js";
import { Course } from "../models/course.models.js";
import { User } from "../models/user.models.js";

export const getAllCourse = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        //check if user passes a query parametery
        // fetch the course

        const { search, category, level } = req.query;
        const filter: any = {};

        if (search) {
            filter.$or = [
                { title: { $regex: String(search), $options: "i" } },
                { description: { $regex: String(search), $options: "i" } },
            ];
        }

        if (category && category !== "All") {
            filter.category = category;
        }

        if (level && level !== "All") {
            filter.level = level;
        }

        const courses = await Course.find(filter).sort({ createdAt: -1 });
        res.status(200).json({ success: true, courses });
    } catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};

export const getEnrolledCourse = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        //get courses from enrolledStudents list using userId
        const userId = req.user?.id;
        const courses = await Course.find({ enrolledStudents: userId }).sort({
            updatedAt: -1,
        });

        res.status(200).json({ courses });
    } catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};

export const getCourseById = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        //take out the courseId from params
        // find the couse from Course in DB using courseId

        const course = await Course.findById(req.params.id);
        if (!course) {
            res.status(404).json({ message: "Course not found" });
            return;
        }

        const userId = req.user?.id;
        const isEnrolled = userId
            ? course.enrolledStudents.some((id) => id.toString() === userId)
            : false;
        const isInstructor = userId
            ? course.instructor.toString() === userId
            : false;

        res.json({
            success: true,
            course,
            isEnrolled,
            isInstructor,
        });
    } catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};

export const getInstructorCourse = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        //find using userId from courses model
        const courses = await Course.find({ instructor: req.user?.id }).sort({
            createdAt: -1,
        });
        res.json({ success: true, courses });
    } catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};

export const createCourse = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        // check user should be instructor or admin
        // validate all fields
        // create course
        const {
            title,
            description,
            category,
            level,
            price,
            thumbnail,
            lectures,
        } = req.body;
        if (!title || !description || !thumbnail) {
            res.status(400).json({
                message: "Title, description and thubnail is required",
            });
            return;
        }

        const user = await User.findById(req.user?.id);
        if (!user) {
            res.status(404).json({ message: "Instructor not found" });
        }

        const course = await Course.create({
            title,
            description,
            category: category || "Development",
            level: level || "Beginner",
            price: Number(price) || 0,
            thumbnail,
            instructor: user?.id,
            instructorName: user?.name,
            lectures: lectures || [],
            enrolledStudents: [],
        });

        res.status(201).json({ success: true, course });
    } catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};

export const updateCourse = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        // check if courseInstructor === userId then allowed
        // validate the required fiedl
        // update in the db
        const course = await Course.findById(req.params.id);
        if (!course) {
            res.status(404).json({ message: "Course not found" });
            return;
        }

        if (
            course.instructor.toString() !== req.user?.id &&
            req.user?.role !== "admin"
        ) {
            res.status(404).json({ message: "Unauthorized to access" });
        }

        const { title, description, price, category, level } = req.body;

        if (title !== undefined) course.title = title;
        if (description !== undefined) course.description = description;
        if (price !== undefined) course.price = price;
        if (category !== undefined) course.category = category;
        if (level !== undefined) course.level = level;

        await course.save();

        res.status(200).json({ success: true, course });
    } catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};

export const deleteCourse = async (
    req: AuthRequest,
    res: Response,
): Promise<void> => {
    try {
        // find the course using course id
        //check if user is instructor or admin and delete progress also
        const course = await Course.findById(req.params.id);
        if (!course) {
            res.status(404).json({ message: "Course not Found" });
            return;
        }

        if (
            course.instructor.toString() !== req.user?.id &&
            req.user?.id !== "admin"
        ) {
            res.status(403).json({ message: "Unauthorized to do actions" });
            return;
        }

        await Course.findByIdAndDelete(req.params.id);

        res.json({ success: true, message: "Course deleted successfully" });
    } catch (error: any) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
    }
};
