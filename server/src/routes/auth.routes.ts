import express from "express";
import {
    getProfile,
    login,
    logout,
    register,
} from "../controllers/auth.controllers.js";
import { requireAuth } from "../middlewares/auth.middlewares.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", requireAuth, logout);
router.get("/me", requireAuth, getProfile);

export default router;
