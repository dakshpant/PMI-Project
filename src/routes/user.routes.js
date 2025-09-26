import { Router } from "express";
import userController from "../app/controllers/user.controller.js"
const router = Router();

router.get("/", userController.homeRoute);
router.post("/", userController.signUp);
router.get("/verify/:token", userController.verifyUser)
export default router;
